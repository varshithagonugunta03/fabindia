// spec: specs/auth-login.plan.md
// seed: tests/seed.spec.ts
import { TC_AUTH_004_DATA } from '@data/auth/tc-auth-004.data';
import { expect, test } from '@fixtures/pages.fixture';

test.describe('Login / Sign-in', () => {
  test(
    `${TC_AUTH_004_DATA.testCaseId}: Login panel: mobile, email & password, forgot password, switching views, and Google sign-in page (no real login)`,
    async ({ homePage, googleAuthPage, testDataCleaner, page, context }, testInfo) => {
      const data = TC_AUTH_004_DATA;

      await test.step('Step 1: Open https://www.fabindia.com/ and verify homepage with Fabindia header logo', async () => {
        await homePage.openHomepageAndVerifyHeaderLogo(data.homeUrl);
      });

      await test.step('Step 2: Click person icon in header and verify right slide-in fabfamily OTP panel opens', async () => {
        await homePage.header.clickLoginPersonIcon();
        await homePage.loginPanel.verifyInitialOtpPanelOpen({
          welcomePrefix: data.expectedWelcomePrefix,
          brandLabel: data.expectedBrandLabel,
          introText: data.expectedIntroText,
          otpHeading: data.expectedOtpHeading,
          dialCode: data.expectedDialCode,
        });
      });

      await test.step('Step 3: Click +91 Mobile number field and verify cursor focus with +91 on the left', async () => {
        await homePage.loginPanel.focusMobileFieldAndVerifyCursorWithDialCode(data.expectedDialCode);
      });

      await test.step('Step 4: Type 12345 and click CONTINUE WITH MOBILE NUMBER; verify phone error below button and heading stays', async () => {
        const errorInfo = await homePage.loginPanel.enterShortMobileAndVerifyError(
          data.invalidShortMobile,
          data.expectedInvalidMobileMessage,
          data.expectedOtpHeading,
        );
        testInfo.annotations.push({
          type: 'Step 4 - Invalid Mobile Error',
          description: `Message = ${errorInfo.message}, Position = ${errorInfo.position}`,
        });
      });

      await test.step('Step 5: Clear +91 Mobile number field and type abcde; verify field stays empty', async () => {
        const actualVal = await homePage.loginPanel.enterLettersAndExpectEmptyMobile(
          data.alphabeticMobileInput,
        );
        testInfo.annotations.push({
          type: 'Step 5 - Alphabetic Mobile Input',
          description: `Field shows = "${actualVal}"`,
        });
      });

      await test.step('Step 6: Clear +91 Mobile number field and type 12345678901; verify truncated to 1234567890', async () => {
        const actualVal = await homePage.loginPanel.enterElevenDigitsAndExpectTruncated(
          data.elevenDigitMobile,
          data.expectedTruncatedMobile,
        );
        testInfo.annotations.push({
          type: 'Step 6 - 11-Digit Mobile Truncation',
          description: `Field shows = ${actualVal}`,
        });
      });

      await test.step('Step 7: Clear mobile field and click Login using password; verify Login Using Email & Password view', async () => {
        await homePage.loginPanel.clearMobileAndSwitchToEmailPassword(
          data.expectedEmailPasswordHeading,
        );
      });

      await test.step('Step 8: Click LOGIN with empty email and password; verify red error message shows', async () => {
        const errorInfo = await homePage.loginPanel.clickLoginEmptyAndVerifyError(
          data.expectedEmptyFieldsMessage,
        );
        testInfo.annotations.push({
          type: 'Step 8 - Empty Email Login Error',
          description: `Message = ${errorInfo.message}, Position = ${errorInfo.position}`,
        });
      });

      await test.step('Step 9: Type qa.test@ in Email address field and verify text shows', async () => {
        await homePage.loginPanel.typeEmailAndVerify(data.invalidFormatEmail);
      });

      await test.step('Step 10: Type Test@123 in Password field and verify password shows as dots', async () => {
        await homePage.loginPanel.typePasswordAndVerifyMasked(data.samplePassword);
      });

      await test.step('Step 11 & Step 12: Click eye icon twice to show Test@123 in plain text then mask back as dots', async () => {
        await homePage.loginPanel.togglePasswordVisibilityTwice(data.samplePassword);
      });

      await test.step('Step 13: Click LOGIN with qa.test@; verify red email format error and heading stays', async () => {
        const errorInfo = await homePage.loginPanel.clickLoginInvalidEmailAndVerifyError(
          data.expectedInvalidEmailMessage,
          data.expectedEmailPasswordHeading,
        );
        testInfo.annotations.push({
          type: 'Step 13 - Invalid Email Format Error',
          description: `Message = ${errorInfo.message}, Position = ${errorInfo.position}`,
        });
      });

      await test.step('Step 14: Click Forgot Password?; verify Forgot Password view with Email, SEND REQUEST, and ‹ Back', async () => {
        await homePage.loginPanel.openForgotPasswordView(data.expectedForgotPasswordHeading);
      });

      await test.step('Step 15: Click SEND REQUEST without typing email; verify red error message shows', async () => {
        const errorInfo = await homePage.loginPanel.clickSendRequestEmptyAndVerifyError(
          data.expectedEmptyFieldsMessage,
        );
        testInfo.annotations.push({
          type: 'Step 15 - Forgot Password Empty Error',
          description: `Message = ${errorInfo.message}, Position = ${errorInfo.position}`,
        });
      });

      await test.step('Step 16: Click ‹ Back below SEND REQUEST and verify Login Using Email & Password shows', async () => {
        await homePage.loginPanel.clickBackToEmailPassword(data.expectedEmailPasswordHeading);
      });

      await test.step('Step 17: Click Login using OTP and verify Login or Create an Account with empty +91 Mobile field', async () => {
        await homePage.loginPanel.clickLoginUsingOtpAndVerifyEmptyMobile(data.expectedOtpHeading);
      });

      await test.step('Step 18: Click × at top right and verify panel closes and homepage shows', async () => {
        await homePage.loginPanel.closePanelViaCross();
        await homePage.expectHomepageVisibleAfterPanelClose();
      });

      await test.step('Step 19: Click person icon in header and verify panel reopens cleanly with empty +91 Mobile field', async () => {
        await homePage.header.clickLoginPersonIcon();
        await homePage.loginPanel.verifyReopenedOtpPanelEmpty(data.expectedOtpHeading);
      });

      await test.step('Step 20: Click Google button (do not pick account) and verify Google Sign-In page opens in same tab', async () => {
        await homePage.loginPanel.clickGoogleSocialButton();
        await googleAuthPage.verifyOpenedInSameTabWithoutSelectingAccount({
          signInWithGoogleBanner: data.expectedGoogleSignInBanner,
          continueToText: data.expectedGoogleContinueText,
        });
      });

      await test.step('Postcondition & Cleanup: Press Back to Fabindia homepage, confirm guest logged out, and clear all data', async () => {
        await googleAuthPage.goBack();
        await homePage.verifyReturnedToHomepageAndLoggedOut();

        const cleanupReport = await testDataCleaner.cleanupAfterTest({
          phase: 'post-test',
          preferUiCartRemoval: false,
        });
        expect(cleanupReport.cartItemsAfter).toBe(0);
        const remainingStorage = await page.evaluate(
          () => window.localStorage.length + window.sessionStorage.length,
        );
        expect(remainingStorage).toBe(0);
        expect(await context.cookies()).toHaveLength(0);

        await testInfo.attach('post-test-cleanup-report', {
          body: JSON.stringify(cleanupReport, null, 2),
          contentType: 'application/json',
        });
      });
    },
  );
});
