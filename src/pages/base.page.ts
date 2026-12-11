import { expect, Locator, Page } from '@playwright/test';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export abstract class BasePage {
  protected readonly actions: HighlightedActions;

  constructor(
    protected readonly page: Page,
    protected readonly highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
  }

  public async navigateTo(url: string): Promise<void> {
    try {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 22_000 });
    } catch (error) {
      const isTimeout = error instanceof Error && /Timeout/i.test(error.message);
      if (!isTimeout) {
        throw error;
      }
      // Third-party deferred CDNs (e.g. unpkg.com) occasionally stall one socket before domcontentloaded.
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 35_000 });
    }
  }

  public async dismissCookieBannerIfVisible(): Promise<void> {
    const acceptBtn = this.page.locator(SELECTORS.cookieBanner.acceptButton);
    const isVisible = await acceptBtn.isVisible().catch(() => false);
    if (isVisible) {
      await this.actions.click(acceptBtn, 'Cookie Banner Accept');
      await this.page
        .locator(SELECTORS.cookieBanner.container)
        .waitFor({ state: 'hidden', timeout: 5000 })
        .catch(() => undefined);
    }
  }

  public async goBack(): Promise<void> {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  public async goForward(): Promise<void> {
    await this.page.goForward({ waitUntil: 'domcontentloaded' });
  }

  public async refreshWithF5(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.page.keyboard.press('F5'),
    ]);
  }

  public async expectUrlMatches(pattern: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }

  /**
   * Delegates to HighlightedActions.expectBoundingBox for shared transient-DOM-safe geometry checks.
   */
  protected async expectBoundingBox(
    locator: Locator,
    label: string,
  ): Promise<{ x: number; y: number; width: number; height: number }> {
    return this.actions.expectBoundingBox(locator, label);
  }
}
