import { expect, Locator, Page } from '@playwright/test';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export class LoginPanelComponent {
  private readonly actions: HighlightedActions;
  public readonly root: Locator;
  public readonly panel: Locator;
  public readonly closeButton: Locator;
  public readonly welcomeText: Locator;
  public readonly brandBadge: Locator;
  public readonly introText: Locator;
  public readonly toastError: Locator;

  public readonly otpBox: Locator;
  public readonly otpHeading: Locator;
  public readonly dialCodePrefix: Locator;
  public readonly mobileInput: Locator;
  public readonly continueMobileButton: Locator;
  public readonly otpOrDivider: Locator;
  public readonly otpGoogleButton: Locator;
  public readonly otpFacebookButton: Locator;
  public readonly otpAppleButton: Locator;
  public readonly loginUsingPasswordLink: Locator;

  public readonly emailPwdBox: Locator;
  public readonly emailPwdHeading: Locator;
  public readonly emailPwdEmailInput: Locator;
  public readonly emailPwdPasswordInput: Locator;
  public readonly passwordEyeToggle: Locator;
  public readonly forgotPasswordLink: Locator;
  public readonly emailPwdLoginButton: Locator;
  public readonly emailPwdOrDivider: Locator;
  public readonly emailPwdGoogleButton: Locator;
  public readonly emailPwdFacebookButton: Locator;
  public readonly emailPwdAppleButton: Locator;
  public readonly loginUsingOtpLink: Locator;

  public readonly forgotBox: Locator;
  public readonly forgotHeading: Locator;
  public readonly forgotEmailInput: Locator;
  public readonly sendRequestButton: Locator;
  public readonly forgotBackLink: Locator;

  constructor(
    page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
    const sel = SELECTORS.loginPanel;
    this.root = page.locator(sel.root).first();
    this.panel = page.locator(sel.panel).first();
    this.closeButton = page.locator(sel.closeButton).first();
    this.welcomeText = page.locator(sel.welcomeText).first();
    this.brandBadge = page.locator(sel.brandBadge).first();
    this.introText = page.locator(sel.introText).first();
    this.toastError = page.locator(sel.toastError).first();

    this.otpBox = page.locator(sel.otpView.box).first();
    this.otpHeading = page.locator(sel.otpView.heading).first();
    this.dialCodePrefix = page.locator(sel.otpView.dialCode).first();
    this.mobileInput = page.locator(sel.otpView.mobileInput).first();
    this.continueMobileButton = page.locator(sel.otpView.continueButton).first();
    this.otpOrDivider = page.locator(sel.otpView.orDivider).first();
    this.otpGoogleButton = page.locator(sel.otpView.googleButton).first();
    this.otpFacebookButton = page.locator(sel.otpView.facebookButton).first();
    this.otpAppleButton = page.locator(sel.otpView.appleButton).first();
    this.loginUsingPasswordLink = page.locator(sel.otpView.loginUsingPasswordLink).first();

    this.emailPwdBox = page.locator(sel.emailPasswordView.box).first();
    this.emailPwdHeading = page.locator(sel.emailPasswordView.heading).first();
    this.emailPwdEmailInput = page.locator(sel.emailPasswordView.emailInput).first();
    this.emailPwdPasswordInput = page.locator(sel.emailPasswordView.passwordInput).first();
    this.passwordEyeToggle = page.locator(sel.emailPasswordView.passwordEyeToggle).first();
    this.forgotPasswordLink = page.locator(sel.emailPasswordView.forgotPasswordLink).first();
    this.emailPwdLoginButton = page.locator(sel.emailPasswordView.loginButton).first();
    this.emailPwdOrDivider = page.locator(sel.emailPasswordView.orDivider).first();
    this.emailPwdGoogleButton = page.locator(sel.emailPasswordView.googleButton).first();
    this.emailPwdFacebookButton = page.locator(sel.emailPasswordView.facebookButton).first();
    this.emailPwdAppleButton = page.locator(sel.emailPasswordView.appleButton).first();
    this.loginUsingOtpLink = page.locator(sel.emailPasswordView.loginUsingOtpLink).first();

    this.forgotBox = page.locator(sel.forgotPasswordView.box).first();
    this.forgotHeading = page.locator(sel.forgotPasswordView.heading).first();
    this.forgotEmailInput = page.locator(sel.forgotPasswordView.emailInput).first();
    this.sendRequestButton = page.locator(sel.forgotPasswordView.sendRequestButton).first();
    this.forgotBackLink = page.locator(sel.forgotPasswordView.backLink).first();
  }

  private async verifyErrorToastBetween(
    expectedText: string,
    upperControl: Locator,
    upperLabel: string,
    lowerControl: Locator,
    lowerLabel: string,
  ): Promise<{ message: string; position: string }> {
    await expect(this.toastError).toBeVisible();
    await expect(this.toastError).toContainText(expectedText);
    const toastBox = await this.actions.expectBoundingBox(this.toastError, `Error Toast (${expectedText})`);
    const upperBox = await this.actions.expectBoundingBox(upperControl, upperLabel);
    const lowerBox = await this.actions.expectBoundingBox(lowerControl, lowerLabel);

    expect(toastBox.y, `Error message should show directly below ${upperLabel}`).toBeGreaterThan(upperBox.y);
    expect(toastBox.y, `Error message should show above ${lowerLabel}`).toBeLessThan(lowerBox.y);

    const message = (await this.toastError.innerText()).replace(/\s+/g, ' ').trim();
    await this.actions.markVerified(this.toastError, `Error: "${message}"`);
    return {
      message,
      position: `Below ${upperLabel}, above ${lowerLabel}`,
    };
  }

  private async verifySocialButtonsRow(
    googleBtn: Locator,
    facebookBtn: Locator,
    appleBtn: Locator,
    viewName: string,
  ): Promise<void> {
    await expect(googleBtn).toBeVisible();
    await expect(facebookBtn).toBeVisible();
    await expect(appleBtn).toBeVisible();
    await this.actions.markVerified(googleBtn, `${viewName}: Google Button`);
  }

  public async verifyInitialOtpPanelOpen(expected: {
    welcomePrefix: string;
    brandLabel: string;
    introText: string;
    otpHeading: string;
    dialCode: string;
  }): Promise<void> {
    await expect(this.panel).toBeVisible();
    const panelBox = await this.actions.expectBoundingBox(this.panel, 'Login Slide-in Panel');
    const closeBox = await this.actions.expectBoundingBox(this.closeButton, 'Login Panel Close ×');
    const welcomeBox = await this.actions.expectBoundingBox(this.welcomeText, 'Welcome Text');

    expect(panelBox.x, 'Login panel should slide in from the right').toBeGreaterThan(600);
    expect(closeBox.y, 'Close button should appear at top right').toBeLessThan(welcomeBox.y);
    expect(closeBox.x, 'Close button should sit on right half of panel').toBeGreaterThan(
      panelBox.x + panelBox.width / 2,
    );

    await expect(this.welcomeText).toContainText(expected.welcomePrefix);
    await expect(this.brandBadge).toHaveAttribute('aria-label', new RegExp(expected.brandLabel, 'i'));
    await expect(this.introText).toContainText(expected.introText);
    await expect(this.otpHeading).toHaveText(expected.otpHeading);
    await expect(this.dialCodePrefix).toContainText(expected.dialCode);
    await expect(this.mobileInput).toBeVisible();
    await expect(this.continueMobileButton).toBeVisible();
    await expect(this.otpOrDivider).toContainText(/\bor\b/i);
    await this.verifySocialButtonsRow(
      this.otpGoogleButton,
      this.otpFacebookButton,
      this.otpAppleButton,
      'OTP View',
    );
    await expect(this.loginUsingPasswordLink).toBeVisible();
    await this.actions.markVerified(this.otpHeading, expected.otpHeading);
  }

  public async focusMobileFieldAndVerifyCursorWithDialCode(expectedDialCode: string): Promise<void> {
    await this.actions.click(this.mobileInput, '+91 Mobile Number Field');
    await expect(this.mobileInput).toBeFocused();
    await expect(this.dialCodePrefix).toContainText(expectedDialCode);

    const dialBox = await this.actions.expectBoundingBox(this.dialCodePrefix, '+91 Prefix');
    const inputBox = await this.actions.expectBoundingBox(this.mobileInput, '+91 Mobile Number Field');
    expect(dialBox.x + dialBox.width, '+91 should sit to the left of the mobile input').toBeLessThanOrEqual(
      inputBox.x + 8,
    );
    await this.actions.markVerified(this.mobileInput, '+91 Focused Input');
  }

  public async enterShortMobileAndVerifyError(
    shortMobile: string,
    expectedError: string,
    expectedHeading: string,
  ): Promise<{ message: string; position: string }> {
    await this.actions.type(this.mobileInput, shortMobile, '+91 Mobile Number Field');
    await this.actions.click(this.continueMobileButton, 'CONTINUE WITH MOBILE NUMBER Button');

    const errorInfo = await this.verifyErrorToastBetween(
      expectedError,
      this.continueMobileButton,
      'CONTINUE WITH MOBILE NUMBER button',
      this.otpOrDivider,
      '"or" divider',
    );
    await expect(this.otpHeading).toHaveText(expectedHeading);
    await this.actions.markVerified(this.otpHeading, `${expectedHeading} Stays`);
    return errorInfo;
  }

  public async enterLettersAndExpectEmptyMobile(letters: string): Promise<string> {
    await this.actions.type(this.mobileInput, letters, '+91 Mobile Number (Letters)');
    const actualVal = await this.mobileInput.inputValue();
    expect(actualVal, 'Mobile field should reject alphabetic characters and remain empty').toBe('');
    await this.actions.markVerified(this.mobileInput, 'Mobile Field Empty After Letters');
    return actualVal;
  }

  public async enterElevenDigitsAndExpectTruncated(
    elevenDigits: string,
    expectedTenDigits: string,
  ): Promise<string> {
    await this.actions.type(this.mobileInput, elevenDigits, '+91 Mobile Number (11 Digits)');
    const actualVal = await this.mobileInput.inputValue();
    expect(actualVal).toBe(expectedTenDigits);
    await this.actions.markVerified(this.mobileInput, `Truncated to ${actualVal}`);
    return actualVal;
  }

  public async clearMobileAndSwitchToEmailPassword(expectedHeading: string): Promise<void> {
    await this.actions.clear(this.mobileInput, '+91 Mobile Number Field');
    await expect(this.mobileInput).toHaveValue('');
    await this.actions.markVerified(this.mobileInput, 'Mobile Field Cleared');

    await this.actions.click(this.loginUsingPasswordLink, 'Login using password Link');
    await expect(this.emailPwdBox).toBeVisible();
    await expect(this.emailPwdHeading).toHaveText(expectedHeading);
    await expect(this.emailPwdEmailInput).toBeVisible();
    await expect(this.emailPwdPasswordInput).toBeVisible();
    await expect(this.passwordEyeToggle).toBeVisible();
    await expect(this.forgotPasswordLink).toBeVisible();
    await expect(this.emailPwdLoginButton).toBeVisible();
    await this.verifySocialButtonsRow(
      this.emailPwdGoogleButton,
      this.emailPwdFacebookButton,
      this.emailPwdAppleButton,
      'Email & Password View',
    );
    await expect(this.loginUsingOtpLink).toBeVisible();
    await this.actions.markVerified(this.emailPwdHeading, expectedHeading);
  }

  public async clickLoginEmptyAndVerifyError(
    expectedError: string,
  ): Promise<{ message: string; position: string }> {
    await expect(this.emailPwdEmailInput).toHaveValue('');
    await expect(this.emailPwdPasswordInput).toHaveValue('');
    await this.actions.click(this.emailPwdLoginButton, 'LOGIN Button (Empty Credentials)');

    return this.verifyErrorToastBetween(
      expectedError,
      this.emailPwdLoginButton,
      'LOGIN button',
      this.emailPwdOrDivider,
      '"or" divider',
    );
  }

  public async typeEmailAndVerify(email: string): Promise<void> {
    await this.actions.type(this.emailPwdEmailInput, email, 'Email address Field');
    await expect(this.emailPwdEmailInput).toHaveValue(email);
    await this.actions.markVerified(this.emailPwdEmailInput, `Email = ${email}`);
  }

  public async typePasswordAndVerifyMasked(password: string): Promise<void> {
    await this.actions.type(this.emailPwdPasswordInput, password, 'Password Field');
    await expect(this.emailPwdPasswordInput).toHaveAttribute('type', 'password');
    await expect(this.emailPwdPasswordInput).toHaveValue(password);
    await this.actions.markVerified(this.emailPwdPasswordInput, 'Password Masked as Dots');
  }

  public async togglePasswordVisibilityTwice(expectedPlainText: string): Promise<void> {
    const pwdBox = await this.actions.expectBoundingBox(this.emailPwdPasswordInput, 'Password Field');
    const eyeBox = await this.actions.expectBoundingBox(this.passwordEyeToggle, 'Password Eye Icon');
    expect(eyeBox.x, 'Eye icon should sit at the right end of Password field').toBeGreaterThan(pwdBox.x);

    await this.actions.click(this.passwordEyeToggle, 'Password Eye Icon (Show)');
    await expect(this.emailPwdPasswordInput).toHaveAttribute('type', 'text');
    await expect(this.emailPwdPasswordInput).toHaveValue(expectedPlainText);
    await this.actions.markVerified(this.emailPwdPasswordInput, `Plain Text: ${expectedPlainText}`);

    await this.actions.click(this.passwordEyeToggle, 'Password Eye Icon (Hide)');
    await expect(this.emailPwdPasswordInput).toHaveAttribute('type', 'password');
    await expect(this.emailPwdPasswordInput).toHaveValue(expectedPlainText);
    await this.actions.markVerified(this.emailPwdPasswordInput, 'Masked as Dots Again');
  }

  public async clickLoginInvalidEmailAndVerifyError(
    expectedError: string,
    expectedHeading: string,
  ): Promise<{ message: string; position: string }> {
    await this.actions.click(this.emailPwdLoginButton, 'LOGIN Button (Invalid Email Format)');
    const info = await this.verifyErrorToastBetween(
      expectedError,
      this.emailPwdLoginButton,
      'LOGIN button',
      this.emailPwdOrDivider,
      '"or" divider',
    );
    await expect(this.emailPwdHeading).toHaveText(expectedHeading);
    await this.actions.markVerified(this.emailPwdHeading, `${expectedHeading} Stays`);
    return info;
  }

  public async openForgotPasswordView(expectedHeading: string): Promise<void> {
    const pwdBox = await this.actions.expectBoundingBox(this.emailPwdPasswordInput, 'Password Field');
    const forgotBox = await this.actions.expectBoundingBox(
      this.forgotPasswordLink,
      'Forgot Password? Link',
    );
    expect(forgotBox.y, 'Forgot Password? should appear below Password field').toBeGreaterThan(pwdBox.y);
    expect(forgotBox.x, 'Forgot Password? should align toward the right edge').toBeGreaterThan(pwdBox.x);

    await this.actions.click(this.forgotPasswordLink, 'Forgot Password? Link');
    await expect(this.forgotBox).toBeVisible();
    await expect(this.forgotHeading).toHaveText(expectedHeading);
    await expect(this.forgotEmailInput).toBeVisible();
    await expect(this.sendRequestButton).toBeVisible();
    await expect(this.forgotBackLink).toBeVisible();

    const sendBox = await this.actions.expectBoundingBox(this.sendRequestButton, 'SEND REQUEST Button');
    const backBox = await this.actions.expectBoundingBox(this.forgotBackLink, '‹ Back Link');
    expect(backBox.y, '‹ Back link should appear below SEND REQUEST').toBeGreaterThan(sendBox.y);
    expect(backBox.x, '‹ Back link should align to the left below SEND REQUEST').toBeLessThanOrEqual(
      sendBox.x + 12,
    );

    await this.actions.markVerified(this.forgotHeading, expectedHeading);
  }

  public async clickSendRequestEmptyAndVerifyError(
    expectedError: string,
  ): Promise<{ message: string; position: string }> {
    await expect(this.forgotEmailInput).toHaveValue('');
    await this.actions.click(this.sendRequestButton, 'SEND REQUEST Button (Empty Email)');

    return this.verifyErrorToastBetween(
      expectedError,
      this.sendRequestButton,
      'SEND REQUEST button',
      this.forgotBackLink,
      '‹ Back link',
    );
  }

  public async clickBackToEmailPassword(expectedHeading: string): Promise<void> {
    await this.actions.click(this.forgotBackLink, '‹ Back Link');
    await expect(this.emailPwdBox).toBeVisible();
    await expect(this.emailPwdHeading).toHaveText(expectedHeading);
    await this.actions.markVerified(this.emailPwdHeading, `Returned to ${expectedHeading}`);
  }

  public async clickLoginUsingOtpAndVerifyEmptyMobile(expectedHeading: string): Promise<void> {
    await this.actions.click(this.loginUsingOtpLink, 'Login using OTP Link');
    await expect(this.otpBox).toBeVisible();
    await expect(this.otpHeading).toHaveText(expectedHeading);
    await expect(this.mobileInput).toHaveValue('');
    await this.actions.markVerified(this.otpHeading, `${expectedHeading} + Empty Mobile`);
  }

  public async closePanelViaCross(): Promise<void> {
    await this.actions.click(this.closeButton, 'Login Panel Close × Button');
    await expect(this.panel).toBeHidden();
  }

  public async verifyReopenedOtpPanelEmpty(expectedHeading: string): Promise<void> {
    await expect(this.panel).toBeVisible();
    await expect(this.otpBox).toBeVisible();
    await expect(this.otpHeading).toHaveText(expectedHeading);
    await expect(this.mobileInput).toHaveValue('');
    await this.actions.markVerified(this.mobileInput, `${expectedHeading} + Empty Mobile`);
  }

  public async clickGoogleSocialButton(): Promise<void> {
    const googleBox = await this.actions.expectBoundingBox(this.otpGoogleButton, 'Google Social Button');
    const orBox = await this.actions.expectBoundingBox(this.otpOrDivider, '"or" divider');
    expect(googleBox.y, 'Google button should appear below "or" divider').toBeGreaterThan(orBox.y);

    await this.actions.click(this.otpGoogleButton, 'Google Sign-In Button');
  }

  public async closeIfOpen(): Promise<void> {
    const visible = await this.panel.isVisible().catch(() => false);
    if (visible && (await this.closeButton.isVisible().catch(() => false))) {
      await this.closeButton.click().catch(() => undefined);
      await this.panel.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined);
    }
  }
}
