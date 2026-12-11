export interface AuthInputValidationData {
  testCaseId: string;
  homeUrl: string;
  expectedWelcomePrefix: string;
  expectedBrandLabel: string;
  expectedIntroText: string;
  expectedOtpHeading: string;
  expectedEmailPasswordHeading: string;
  expectedForgotPasswordHeading: string;
  expectedDialCode: string;
  invalidShortMobile: string;
  alphabeticMobileInput: string;
  elevenDigitMobile: string;
  expectedTruncatedMobile: string;
  invalidFormatEmail: string;
  samplePassword: string;
  expectedInvalidMobileMessage: string;
  expectedEmptyFieldsMessage: string;
  expectedInvalidEmailMessage: string;
  expectedGoogleSignInBanner: string;
  expectedGoogleContinueText: string;
}
