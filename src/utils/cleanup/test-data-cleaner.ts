import { BrowserContext, expect, Page } from '@playwright/test';
import { SELECTORS } from '@constants/selectors.constants';
import { CleanupOptions, CleanupReport } from '@app-types/cleanup.types';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export class TestDataCleaner {
  private readonly actions: HighlightedActions;
  private postCleanupDone = false;

  constructor(
    private readonly page: Page,
    private readonly context: BrowserContext,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
  }

  public get hasCompletedPostCleanup(): boolean {
    return this.postCleanupDone;
  }

  public async ensureCleanPreTestState(): Promise<CleanupReport> {
    this.postCleanupDone = false;
    return this.runCleanup({
      phase: 'pre-test',
      preferUiCartRemoval: false,
      clearStorage: true,
      clearCookies: true,
    });
  }

  public async cleanupAfterTest(options?: CleanupOptions): Promise<CleanupReport> {
    const report = await this.runCleanup({
      phase: 'post-test',
      preferUiCartRemoval: true,
      clearStorage: true,
      clearCookies: true,
      ...options,
    });
    this.postCleanupDone = true;
    return report;
  }

  private async runCleanup(options: Required<CleanupOptions>): Promise<CleanupReport> {
    let cartItemsBefore = 0;
    let cartItemsAfter = 0;
    let removedViaUi = false;
    let clearedViaApi = false;
    let localStorageKeysCleared = 0;
    let sessionStorageKeysCleared = 0;
    let cookiesCleared = 0;

    const canAccessStorefront =
      !this.page.isClosed() && /^https:\/\/(www\.)?fabindia\.com/i.test(this.page.url());

    if (canAccessStorefront) {
      cartItemsBefore = await this.getStorefrontCartCount();

      if (cartItemsBefore > 0 && options.preferUiCartRemoval && /\/cart\b/i.test(this.page.url())) {
        removedViaUi = await this.clearCartItemsViaUi();
      }

      const remainingAfterUi = await this.getStorefrontCartCount();
      if (remainingAfterUi > 0 || cartItemsBefore > 0) {
        clearedViaApi = await this.clearStorefrontCartViaApi();
      }
      cartItemsAfter = await this.getStorefrontCartCount();

      if (options.clearStorage) {
        const storageCounts = await this.clearBrowserStorage();
        localStorageKeysCleared = storageCounts.localCount;
        sessionStorageKeysCleared = storageCounts.sessionCount;
      }
    }

    if (options.clearCookies) {
      try {
        const existingCookies = await this.context.cookies();
        cookiesCleared = existingCookies.length;
        if (cookiesCleared > 0) {
          await this.context.clearCookies();
        }
      } catch {
        // Ignore if browser context is already closing.
      }
    }

    return {
      phase: options.phase,
      cartItemsBefore,
      cartItemsAfter,
      removedViaUi,
      clearedViaApi,
      localStorageKeysCleared,
      sessionStorageKeysCleared,
      cookiesCleared,
      timestamp: new Date().toISOString(),
    };
  }

  private async getStorefrontCartCount(): Promise<number> {
    try {
      return await this.page.evaluate(async () => {
        const res = await fetch('/cart.js', { credentials: 'same-origin' });
        if (!res.ok) return 0;
        const data = (await res.json()) as { item_count?: number };
        return typeof data.item_count === 'number' ? data.item_count : 0;
      });
    } catch {
      return 0;
    }
  }

  private async clearCartItemsViaUi(): Promise<boolean> {
    let removedAny = false;
    try {
      const removeButtons = this.page.locator('main').locator(SELECTORS.cartPage.removeItemButton);
      let safetyLimit = 10;
      while (safetyLimit > 0) {
        const countBefore = await removeButtons.count();
        if (countBefore === 0) break;

        const firstBtn = removeButtons.first();
        if (!(await firstBtn.isVisible().catch(() => false))) break;

        await this.actions.click(firstBtn, 'Remove Bag Item (Cleanup)');
        removedAny = true;
        await expect(removeButtons).toHaveCount(countBefore - 1, { timeout: 8000 });
        safetyLimit -= 1;
      }

      const emptyMsg = this.page.locator(SELECTORS.cartPage.emptyBagMessage).first();
      await emptyMsg.waitFor({ state: 'visible', timeout: 8000 });
      await this.actions.markVerified(emptyMsg, 'Cleanup Verified: Bag Empty');
    } catch {
      // Fallback to API cart clear below.
    }
    return removedAny;
  }

  private async clearStorefrontCartViaApi(): Promise<boolean> {
    try {
      return await this.page.evaluate(async () => {
        const clearRes = await fetch('/cart/clear.js', {
          method: 'POST',
          credentials: 'same-origin',
        });
        await fetch('/cart/update.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ note: '', attributes: {} }),
        }).catch(() => undefined);
        return clearRes.ok;
      });
    } catch {
      return false;
    }
  }

  private async clearBrowserStorage(): Promise<{ localCount: number; sessionCount: number }> {
    try {
      return await this.page.evaluate(() => {
        const localCount = window.localStorage.length;
        const sessionCount = window.sessionStorage.length;
        window.localStorage.clear();
        window.sessionStorage.clear();
        return { localCount, sessionCount };
      });
    } catch {
      return { localCount: 0, sessionCount: 0 };
    }
  }
}
