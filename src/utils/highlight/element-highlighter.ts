import { Locator, Page } from '@playwright/test';
import { HighlightRuntimeConfig } from '@config/env.config';
import { HighlightKind, HighlightOptions } from '@app-types/highlight.types';

const PALETTE: Record<HighlightKind, { border: string; glow: string; bg: string; badgeBg: string }> = {
  action: {
    border: '#ff4d00',
    glow: 'rgba(255, 77, 0, 0.38)',
    bg: 'rgba(255, 77, 0, 0.08)',
    badgeBg: '#ff4d00',
  },
  hover: {
    border: '#7c3aed',
    glow: 'rgba(124, 58, 237, 0.36)',
    bg: 'rgba(124, 58, 237, 0.08)',
    badgeBg: '#7c3aed',
  },
  drag: {
    border: '#0284c7',
    glow: 'rgba(2, 132, 199, 0.36)',
    bg: 'rgba(2, 132, 199, 0.08)',
    badgeBg: '#0284c7',
  },
  assert: {
    border: '#059669',
    glow: 'rgba(5, 150, 105, 0.36)',
    bg: 'rgba(5, 150, 105, 0.08)',
    badgeBg: '#059669',
  },
};

export class ElementHighlighter {
  private readonly isActive: boolean;

  constructor(
    private readonly page: Page,
    private readonly isHeaded: boolean,
    private readonly config: HighlightRuntimeConfig,
  ) {
    this.isActive = this.config.enabled && (this.isHeaded || process.env.HIGHLIGHT_FIELDS === 'true');
  }

  public get active(): boolean {
    return this.isActive;
  }

  public async highlight(locator: Locator, options: HighlightOptions): Promise<void> {
    if (!this.isActive) return;

    const kind = options.kind ?? 'action';
    if (kind === 'assert' && !this.config.highlightAssertions) return;

    const holdMs = options.holdMs ?? this.config.durationMs;
    const palette = PALETTE[kind];

    try {
      await locator.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => undefined);
      const box = await locator.boundingBox({ timeout: 3000 }).catch(() => null);
      if (!box || box.width <= 0 || box.height <= 0) return;

      await this.page.evaluate(
        ({ rect, label, colors }) => {
          const styleId = 'pw-field-highlight-style';
          if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = `
              @keyframes pwHighlightPulse {
                0% { transform: scale(1.02); opacity: 0.9; }
                50% { transform: scale(1); opacity: 1; }
                100% { transform: scale(1.01); opacity: 0.98; }
              }
              #pw-field-highlight-overlay {
                position: fixed;
                pointer-events: none;
                z-index: 2147483646;
                border-radius: 6px;
                box-sizing: border-box;
                animation: pwHighlightPulse 0.45s ease-in-out infinite alternate;
                transition: all 0.12s ease-out;
              }
              #pw-field-highlight-badge {
                position: fixed;
                pointer-events: none;
                z-index: 2147483647;
                padding: 3px 9px;
                border-radius: 4px;
                color: #ffffff;
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.03em;
                white-space: nowrap;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
              }
            `;
            document.head.appendChild(style);
          }

          let overlay = document.getElementById('pw-field-highlight-overlay');
          if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'pw-field-highlight-overlay';
            document.body.appendChild(overlay);
          }

          let badge = document.getElementById('pw-field-highlight-badge');
          if (!badge) {
            badge = document.createElement('div');
            badge.id = 'pw-field-highlight-badge';
            document.body.appendChild(badge);
          }

          const pad = 4;
          const left = Math.max(2, rect.x - pad);
          const top = Math.max(2, rect.y - pad);
          const width = rect.width + pad * 2;
          const height = rect.height + pad * 2;

          overlay.style.left = `${left}px`;
          overlay.style.top = `${top}px`;
          overlay.style.width = `${width}px`;
          overlay.style.height = `${height}px`;
          overlay.style.border = `3px solid ${colors.border}`;
          overlay.style.backgroundColor = colors.bg;
          overlay.style.boxShadow = `0 0 0 4px ${colors.glow}, 0 0 18px ${colors.glow}`;

          badge.textContent = label;
          badge.style.backgroundColor = colors.badgeBg;
          const badgeTop = top > 28 ? top - 24 : top + height + 6;
          const badgeLeft = Math.min(window.innerWidth - 280, Math.max(4, left));
          badge.style.top = `${badgeTop}px`;
          badge.style.left = `${Math.max(4, badgeLeft)}px`;
        },
        { rect: box, label: options.label, colors: palette },
      );

      if (holdMs > 0) {
        await this.page.waitForTimeout(holdMs);
      }
      if (!options.sticky) {
        await this.clear();
      }
    } catch {
      // Ignore transient DOM errors caused by immediate page navigation.
    }
  }

  public async clear(): Promise<void> {
    if (!this.isActive) return;
    try {
      await this.page.evaluate(() => {
        document.getElementById('pw-field-highlight-overlay')?.remove();
        document.getElementById('pw-field-highlight-badge')?.remove();
      });
    } catch {
      // Page may have navigated or closed.
    }
  }
}
