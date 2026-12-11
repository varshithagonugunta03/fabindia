import { expect, Locator, Page } from '@playwright/test';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';

export class HighlightedActions {
  constructor(
    private readonly page: Page,
    private readonly highlighter: ElementHighlighter,
  ) {}

  public async click(locator: Locator, fieldName: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await this.highlighter.highlight(locator, {
      label: `CLICK · ${fieldName}`,
      kind: 'action',
      sticky: true,
    });
    await locator.click();
    await this.highlighter.clear();
  }

  public async type(locator: Locator, text: string, fieldName: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await this.highlighter.highlight(locator, {
      label: `TYPE "${text}" · ${fieldName}`,
      kind: 'action',
      sticky: true,
    });
    await locator.click();
    await locator.fill('');
    await locator.pressSequentially(text, {
      delay: this.highlighter.active ? 35 : 0,
    });
    await this.highlighter.clear();
  }

  public async clear(locator: Locator, fieldName: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await this.highlighter.highlight(locator, {
      label: `CLEAR · ${fieldName}`,
      kind: 'action',
      sticky: true,
    });
    await locator.click();
    await locator.fill('');
    await this.highlighter.clear();
  }

  public async pressKey(locator: Locator, key: string, fieldName: string): Promise<void> {
    await this.highlighter.highlight(locator, {
      label: `KEY [${key}] · ${fieldName}`,
      kind: 'action',
      sticky: true,
    });
    await locator.press(key);
    await this.highlighter.clear();
  }

  public async hover(locator: Locator, fieldName: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await this.highlighter.highlight(locator, {
      label: `HOVER · ${fieldName}`,
      kind: 'hover',
      sticky: true,
    });
    await locator.hover();
    await this.page.waitForTimeout(this.highlighter.active ? 250 : 100);
    await this.highlighter.clear();
  }

  public async dragHorizontalSlider(
    locator: Locator,
    fromRatio: number,
    toRatio: number,
    fieldName: string,
  ): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await this.highlighter.highlight(locator, {
      label: `DRAG · ${fieldName}`,
      kind: 'drag',
      sticky: true,
    });
    const box = await locator.boundingBox();
    if (!box) {
      throw new Error(`Cannot drag "${fieldName}" because boundingBox is null.`);
    }

    const startX = box.x + box.width * fromRatio;
    const endX = box.x + Math.max(2, box.width * toRatio);
    const centerY = box.y + box.height / 2;

    await this.page.mouse.move(startX, centerY);
    await this.page.mouse.down();
    await this.page.mouse.move(endX, centerY, { steps: 12 });
    await this.page.mouse.up();
    await this.highlighter.clear();
  }

  public async markVerified(locator: Locator, assertionName: string): Promise<void> {
    await this.highlighter.highlight(locator, {
      label: `VERIFIED · ${assertionName}`,
      kind: 'assert',
      holdMs: this.highlighter.active ? 200 : 0,
    });
  }

  /**
   * Waits for an element to be visible with a non-empty bounding box across transient DOM swaps.
   */
  public async expectBoundingBox(
    locator: Locator,
    label: string,
  ): Promise<{ x: number; y: number; width: number; height: number }> {
    await expect(locator, `${label} should be visible`).toBeVisible();
    let box: { x: number; y: number; width: number; height: number } | null = null;
    await expect
      .poll(
        async () => {
          box = await locator.boundingBox().catch(() => null);
          return Boolean(box && box.width > 0 && box.height > 0);
        },
        {
          message: `Expected non-empty boundingBox for "${label}"`,
          timeout: 10_000,
        },
      )
      .toBe(true);
    if (!box) {
      throw new Error(`Missing boundingBox for "${label}"`);
    }
    return box;
  }
}
