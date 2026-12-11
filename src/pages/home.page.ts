import { expect, Page } from '@playwright/test';
import { ROUTE_PATTERNS } from '@config/routes.config';
import { BasePage } from '@pages/base.page';
import { HeaderComponent } from '@components/header.component';
import { LoginPanelComponent } from '@components/login-panel.component';
import { SearchOverlayComponent } from '@components/search-overlay.component';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';

export class HomePage extends BasePage {
  public readonly header: HeaderComponent;
  public readonly loginPanel: LoginPanelComponent;
  public readonly searchOverlay: SearchOverlayComponent;

  constructor(page: Page, highlighter: ElementHighlighter) {
    super(page, highlighter);
    this.header = new HeaderComponent(page, highlighter);
    this.loginPanel = new LoginPanelComponent(page, highlighter);
    this.searchOverlay = new SearchOverlayComponent(page, highlighter);
  }

  public async openHomepageAndVerifyHeaderLogo(url: string): Promise<void> {
    await this.navigateTo(url);
    await this.expectUrlMatches(ROUTE_PATTERNS.home);
    await this.header.verifyLogoOnly();
    await this.dismissCookieBannerIfVisible();
  }

  public async expectHomepageVisibleAfterPanelClose(): Promise<void> {
    await this.expectUrlMatches(ROUTE_PATTERNS.home);
    await expect(this.header.logoImage).toBeVisible();
    await expect(this.loginPanel.panel).toBeHidden();
    await this.actions.markVerified(this.header.logoImage, 'Homepage Visible');
  }

  public async verifyReturnedToHomepageAndLoggedOut(): Promise<void> {
    await this.expectUrlMatches(ROUTE_PATTERNS.home);
    await this.header.verifyLogoOnly();
    await this.loginPanel.closeIfOpen();
    await this.header.verifyGuestLoggedOut();
  }

  public async openAndVerify(url: string): Promise<void> {
    await this.navigateTo(url);
    await this.expectUrlMatches(ROUTE_PATTERNS.home);
    await this.header.verifyLogoAndAnnouncementBanner();
    await this.header.verifyEmptyBagPrecondition();
  }

  public async expectHomepageShowingAfterOverlayClose(): Promise<void> {
    await this.expectUrlMatches(ROUTE_PATTERNS.home);
    await expect(this.header.logoImage).toBeVisible();
    await expect(this.searchOverlay.dialog).toBeHidden();
    await this.actions.markVerified(this.header.logoImage, 'Homepage Visible');
  }
}
