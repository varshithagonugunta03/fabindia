import { expect, Locator, Page } from '@playwright/test';
import { ROUTE_PATTERNS } from '@config/routes.config';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { BasePage } from '@pages/base.page';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';

export class GoogleAuthPage extends BasePage {
  public readonly signInWithGoogleText: Locator;
  public readonly heading: Locator;
  public readonly continueToFabindiaText: Locator;

  constructor(page: Page, highlighter: ElementHighlighter) {
    super(page, highlighter);
    this.signInWithGoogleText = page.locator(SELECTORS.googleAuthPage.signInWithGoogleText).first();
    this.heading = page.locator(SELECTORS.googleAuthPage.heading).first();
    this.continueToFabindiaText = page
      .locator(SELECTORS.googleAuthPage.continueToFabindiaText)
      .first();
  }

  public async verifyOpenedInSameTabWithoutSelectingAccount(expectedTexts: {
    signInWithGoogleBanner: string;
    continueToText: string;
  }): Promise<void> {
    await this.page.waitForURL(ROUTE_PATTERNS.googleAuth, { timeout: 25_000 });
    expect(this.page.context().pages(), 'Google sign-in should open in the same tab').toHaveLength(1);

    await expect(this.signInWithGoogleText).toBeVisible({ timeout: 15_000 });
    await expect(this.signInWithGoogleText).toContainText(expectedTexts.signInWithGoogleBanner);
    await expect(this.heading).toBeVisible();
    await expect(this.heading).toHaveText(EXPECTED_MESSAGES.auth.googleHeadingPattern);
    await expect(this.continueToFabindiaText).toBeVisible();
    await expect(this.continueToFabindiaText).toContainText(expectedTexts.continueToText);

    await this.actions.markVerified(this.signInWithGoogleText, expectedTexts.signInWithGoogleBanner);
    await this.actions.markVerified(this.heading, 'Google Sign-In Heading');
    await this.actions.markVerified(this.continueToFabindiaText, expectedTexts.continueToText);
  }
}
