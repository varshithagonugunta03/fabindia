import { envConfig } from '@config/env.config';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { AuthInputValidationData } from '@app-types/auth.types';

export const TC_AUTH_004_DATA: AuthInputValidationData = {
  testCaseId: 'TC_AUTH_004',
  homeUrl: envConfig.baseUrl,
  expectedWelcomePrefix: EXPECTED_MESSAGES.auth.welcomePrefix,
  expectedBrandLabel: EXPECTED_MESSAGES.auth.brandLabel,
  expectedIntroText: EXPECTED_MESSAGES.auth.introText,
  expectedOtpHeading: EXPECTED_MESSAGES.auth.otpHeading,
  expectedEmailPasswordHeading: EXPECTED_MESSAGES.auth.emailPasswordHeading,
  expectedForgotPasswordHeading: EXPECTED_MESSAGES.auth.forgotPasswordHeading,
  expectedDialCode: EXPECTED_MESSAGES.auth.dialCode,
  invalidShortMobile: '12345',
  alphabeticMobileInput: 'abcde',
  elevenDigitMobile: '12345678901',
  expectedTruncatedMobile: '1234567890',
  invalidFormatEmail: 'qa.test@',
  samplePassword: 'Test@123',
  expectedInvalidMobileMessage: EXPECTED_MESSAGES.auth.invalidMobileError,
  expectedEmptyFieldsMessage: EXPECTED_MESSAGES.auth.emptyFieldsError,
  expectedInvalidEmailMessage: EXPECTED_MESSAGES.auth.invalidEmailOrPhoneError,
  expectedGoogleSignInBanner: EXPECTED_MESSAGES.auth.googleBannerText,
  expectedGoogleContinueText: EXPECTED_MESSAGES.auth.googleContinueText,
};
