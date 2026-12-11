import { expect, Locator, Page } from '@playwright/test';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export class HeaderComponent {
  private readonly page: Page;
  private readonly actions: HighlightedActions;
  public readonly announcementBanner: Locator;
  public readonly logoImage: Locator;
  public readonly searchTrigger: Locator;
  public readonly loginButton: Locator;
  public readonly wishlistLink: Locator;
  public readonly bagLink: Locator;
  public readonly bagCountBubble: Locator;
  public readonly bagStatusText: Locator;

  constructor(
    page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.page = page;
    this.actions = new HighlightedActions(page, highlighter);
    this.announcementBanner = page
      .getByRole('complementary')
      .locator('p')
      .filter({ hasText: EXPECTED_MESSAGES.announcementBanner })
      .first();
    this.logoImage = page.locator(SELECTORS.header.logoImage).first();
    this.searchTrigger = page.locator(SELECTORS.header.searchTrigger).first();
    this.loginButton = page.locator(SELECTORS.header.loginButton).first();
    this.wishlistLink = page.locator(SELECTORS.header.wishlistLink).first();
    this.bagLink = page.locator(SELECTORS.header.bagLink).first();
    this.bagCountBubble = page.locator(SELECTORS.header.bagCountBubble).first();
    this.bagStatusText = page.locator(SELECTORS.header.bagStatusText).first();
  }

  public async verifyLogoOnly(): Promise<void> {
    await expect(this.logoImage).toBeVisible();
    await this.actions.markVerified(this.logoImage, 'Fabindia Header Logo');
  }

  public async verifyLogoAndAnnouncementBanner(): Promise<void> {
    await expect(this.announcementBanner).toBeVisible();
    await this.actions.markVerified(this.announcementBanner, 'Free Shipping Announcement Banner');

    await expect(this.logoImage).toBeVisible();
    await this.actions.markVerified(this.logoImage, 'Fabindia Header Logo');
  }

  public async clickSearchField(): Promise<void> {
    await this.page.waitForFunction(() => {
      const modal = document.getElementById('search-modal') as { showDialog?: unknown } | null;
      return Boolean(modal && typeof modal.showDialog === 'function');
    });
    await this.actions.click(this.searchTrigger, 'Header Search Field');
  }

  public async verifyBagCount(expectedCount: number): Promise<void> {
    await expect(this.bagCountBubble).toBeVisible();
    await expect(this.bagCountBubble).toHaveText(String(expectedCount));
    await this.actions.markVerified(this.bagLink, `Header Bag Count = ${expectedCount}`);
  }

  public async verifyEmptyBagPrecondition(): Promise<void> {
    const bubbleVisible = await this.bagCountBubble.isVisible().catch(() => false);
    if (bubbleVisible) {
      const text = (await this.bagCountBubble.innerText()).trim();
      expect(text === '' || text === '0', `Expected empty bag initially, got "${text}"`).toBeTruthy();
    }
  }

  public async clickBagIcon(): Promise<void> {
    await this.actions.click(this.bagLink, 'Header Shopping Bag Icon');
  }

  public async clickLoginPersonIcon(): Promise<void> {
    const searchBox = await this.actions.expectBoundingBox(this.searchTrigger, 'Header Search Icon');
    const loginBox = await this.actions.expectBoundingBox(this.loginButton, 'Header Person Login Icon');
    const wishlistBox = await this.actions.expectBoundingBox(
      this.wishlistLink,
      'Header Heart / Wishlist Icon',
    );
    expect(loginBox.x, 'Person icon should sit right of Search icon').toBeGreaterThan(searchBox.x);
    expect(loginBox.x, 'Person icon should sit left of Heart / Wishlist icon').toBeLessThan(
      wishlistBox.x,
    );
    await this.actions.click(this.loginButton, 'Header Person Login Icon');
  }

  public async verifyGuestLoggedOut(): Promise<void> {
    await expect(this.loginButton).toBeVisible();
    await expect(this.loginButton).toHaveAttribute('aria-label', /Login/i);
    await this.actions.markVerified(this.loginButton, 'Guest Still Logged Out (Login Icon)');
  }
}
