# Authentication / Login Panel Test Plan

## Application Overview

Fabindia's right-hand slide-in Login panel (`#fab-login`) lets guest shoppers validate mobile OTP input rules, Email & Password login fields and password masking toggle, Forgot Password reset validation, view switching between OTP / Password / Forgot Password, closing/reopening state reset, and Google OAuth sign-in page navigation without signing in.

## Test Scenarios

### 1. Login / Sign-in

**Seed:** `tests/seed.spec.ts`

#### 1.1. tc-auth-004-login-panel

**File:** `tests/ui-testing/auth/tc-auth-004-login-panel.spec.ts`

**Steps:**
  1. Open `https://www.fabindia.com/` and verify homepage with Fabindia header logo.
  2. Click the person icon in the header between search and heart icons -> verify panel slides in from the right (`Welcome to fabfamily`, `Join the FabFamily community...`, `Login or Create an Account`, `+91 Mobile number`, `CONTINUE WITH MOBILE NUMBER`, `or`, Google/Facebook/Apple, `Login using password`, `×`).
  3. Click the `+91 Mobile number` field -> verify cursor focused and `+91` to its left.
  4. Type `12345` and click `CONTINUE WITH MOBILE NUMBER` -> verify red error `"Please enter a valid Phone Number"` below button / above `or`, heading stays.
  5. Clear and type `abcde` -> verify mobile field stays empty.
  6. Clear and type `12345678901` -> verify mobile field truncates to `1234567890`.
  7. Clear mobile field and click `Login using password` -> verify `Login Using Email & Password` view opens.
  8. Click `LOGIN` with empty Email and Password -> verify red error shows.
  9. Type `qa.test@` in `Email address` -> verify value.
  10. Type `Test@123` in `Password` -> verify masked as dots (`type="password"`).
  11. Click eye icon -> verify plain text `Test@123` (`type="text"`).
  12. Click eye icon again -> verify masked as dots (`type="password"`).
  13. Click `LOGIN` -> verify red email format error shows and `Login Using Email & Password` heading stays.
  14. Click `Forgot Password?` -> verify `Forgot Password` heading, `Email address`, `SEND REQUEST`, and `‹ Back`.
  15. Click `SEND REQUEST` with empty Email -> verify red error shows.
  16. Click `‹ Back` -> verify heading returns to `Login Using Email & Password`.
  17. Click `Login using OTP` -> verify heading returns to `Login or Create an Account` and mobile field is empty.
  18. Click `×` -> verify panel closes and homepage shows.
  19. Click header person icon -> verify panel reopens with `Login or Create an Account` and empty `+91 Mobile number` field.
  20. Click `Google` button (do not choose an account) -> verify same tab opens Google's `Sign in with Google` page with `Choose an account` / `Sign in` and `"to continue to fabindia.com"`.
  21. Postconditions & Cleanup: press browser Back button to return to `https://www.fabindia.com/`, confirm user is still logged out, and run post-test storage/cookie/session cleanup for repeat executions.
