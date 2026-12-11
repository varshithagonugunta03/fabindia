import { expect, Locator, Page } from '@playwright/test';
import { ROUTE_PATTERNS } from '@config/routes.config';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { CheckoutOrderSummarySnapshot } from '@app-types/cart-checkout.types';
import { BasePage } from '@pages/base.page';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { parseRupeeAmount } from '@utils/parsers/price.parser';

export class CheckoutPage extends BasePage {
  public readonly logoLink: Locator;
  public readonly contactRegion: Locator;
  public readonly signInLink: Locator;
  public readonly emailInput: Locator;
  public readonly deliveryGroup: Locator;
  public readonly shippingMethodHeading: Locator;
  public readonly paymentRegion: Locator;
  public readonly payNowButton: Locator;
  public readonly orderSummaryToggleButton: Locator;
  public readonly orderSummaryAside: Locator;
  public readonly shoppingCartTable: Locator;
  public readonly costSummaryTable: Locator;

  constructor(page: Page, highlighter: ElementHighlighter) {
    super(page, highlighter);
    this.logoLink = page.locator(SELECTORS.checkoutPage.logoLink).first();
    this.contactRegion = page.getByRole('region', { name: 'Contact' }).first();
    this.signInLink = this.contactRegion.getByRole('link', { name: 'Sign in' }).first();
    this.emailInput = this.contactRegion.getByRole('textbox', { name: 'Email' }).first();
    this.deliveryGroup = page.getByRole('group', { name: 'Delivery' }).first();
    this.shippingMethodHeading = page.getByRole('heading', { name: 'Shipping method' }).first();
    this.paymentRegion = page.getByRole('region', { name: 'Payment' }).first();
    this.payNowButton = page.getByRole('button', { name: /Pay now/i }).first();
    this.orderSummaryToggleButton = page
      .getByRole('button', { name: /Fabcoins,\s*Gift Card\s*&\s*Order Summary/i })
      .filter({ visible: true })
      .first();
    this.orderSummaryAside = page.getByRole('complementary').first();
    this.shoppingCartTable = page.getByRole('table', { name: 'Shopping cart' }).first();
    this.costSummaryTable = page.getByRole('table', { name: 'Cost summary' }).first();
  }

  public async waitForLoaded(): Promise<void> {
    await this.page.waitForURL(ROUTE_PATTERNS.checkout, { timeout: 30_000 });
    await expect(this.contactRegion).toBeVisible({ timeout: 25_000 });
  }

  public async verifyHeaderContactAndSummaryBar(expectedTotalAmount: number): Promise<void> {
    await expect(this.logoLink).toBeVisible();
    await this.actions.markVerified(this.logoLink, 'Checkout Fabindia Logo');

    await expect(this.contactRegion).toBeVisible();
    await expect(this.signInLink).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await this.actions.markVerified(this.signInLink, 'Contact: Sign in Link');
    await this.actions.markVerified(this.emailInput, 'Contact: Email Field');

    const hasMobileToggleBar = await this.orderSummaryToggleButton.isVisible().catch(() => false);
    if (hasMobileToggleBar) {
      await expect(this.orderSummaryToggleButton).toContainText(EXPECTED_MESSAGES.checkout.summaryBarText);
      const barText = await this.orderSummaryToggleButton.innerText();
      expect(parseRupeeAmount(barText)).toBe(expectedTotalAmount);
      await this.actions.markVerified(this.orderSummaryToggleButton, 'Order Summary Top Bar');
    } else {
      await expect(this.shoppingCartTable).toBeVisible();
      await expect(this.costSummaryTable).toBeVisible();
      const totalRow = this.costSummaryTable.getByRole('row', { name: /^Total\b/i }).first();
      await expect(totalRow).toBeVisible();
      expect(parseRupeeAmount(await totalRow.innerText())).toBe(expectedTotalAmount);
      await this.actions.markVerified(this.costSummaryTable, 'Order Summary & Total');
    }
  }

  public async verifyDeliverySection(): Promise<void> {
    await expect(this.deliveryGroup).toBeVisible();

    const contactBox = await this.contactRegion.boundingBox();
    const deliveryBox = await this.deliveryGroup.boundingBox();
    expect(contactBox && deliveryBox).toBeTruthy();
    if (contactBox && deliveryBox) {
      expect(deliveryBox.y, 'Delivery section should appear below Contact').toBeGreaterThan(
        contactBox.y,
      );
    }

    const firstName = this.deliveryGroup.getByRole('textbox', { name: 'First name' }).first();
    const lastName = this.deliveryGroup.getByRole('textbox', { name: 'Last name' }).first();
    const country = this.deliveryGroup.getByRole('combobox', { name: 'Country/Region' }).first();
    const address = this.deliveryGroup.getByRole('combobox', { name: 'Address' }).first();
    const apartment = this.deliveryGroup
      .getByRole('textbox', { name: 'Apartment, suite, etc.' })
      .first();
    const city = this.deliveryGroup.getByRole('textbox', { name: 'City' }).first();
    const state = this.deliveryGroup.getByRole('combobox', { name: 'State' }).first();
    const pinCode = this.deliveryGroup.getByRole('textbox', { name: 'PIN code' }).first();
    const phone = this.deliveryGroup.getByRole('textbox', { name: 'Phone' }).first();
    const saveInfo = this.deliveryGroup
      .getByRole('checkbox', { name: /Save this information for next time/i })
      .first();

    await expect(country).toBeVisible();
    await expect(country).toContainText(/India/i);
    await expect(firstName).toBeVisible();
    await expect(lastName).toBeVisible();
    await expect(address).toBeVisible();
    await expect(apartment).toBeVisible();
    await expect(city).toBeVisible();
    await expect(state).toBeVisible();
    await expect(pinCode).toBeVisible();
    await expect(phone).toBeVisible();
    await expect(saveInfo).toBeVisible();

    await this.actions.markVerified(firstName, 'Delivery: First & Last Name');
    await this.actions.markVerified(address, 'Delivery: Address & Location Fields');
    await this.actions.markVerified(saveInfo, 'Save this information for next time');
  }

  public async verifyShippingMethodSection(): Promise<void> {
    await expect(this.shippingMethodHeading).toBeVisible();
    const deliveryBox = await this.deliveryGroup.boundingBox();
    const shippingBox = await this.shippingMethodHeading.boundingBox();
    expect(deliveryBox && shippingBox).toBeTruthy();
    if (deliveryBox && shippingBox) {
      expect(shippingBox.y, 'Shipping method should appear below Delivery').toBeGreaterThan(
        deliveryBox.y,
      );
    }

    const shippingPrompt = this.page.getByText(EXPECTED_MESSAGES.checkout.shippingPrompt).first();
    await expect(shippingPrompt).toBeVisible();
    await this.actions.markVerified(shippingPrompt, 'Shipping Method Prompt');
  }

  public async verifyPaymentSection(): Promise<void> {
    await expect(this.paymentRegion).toBeVisible();
    const shippingBox = await this.shippingMethodHeading.boundingBox();
    const paymentBox = await this.paymentRegion.boundingBox();
    expect(shippingBox && paymentBox).toBeTruthy();
    if (shippingBox && paymentBox) {
      expect(paymentBox.y, 'Payment section should appear below Shipping method').toBeGreaterThan(
        shippingBox.y,
      );
    }

    await expect(
      this.paymentRegion.getByText(EXPECTED_MESSAGES.checkout.paymentEncryptedNote).first(),
    ).toBeVisible();

    const razorpayLabel = this.paymentRegion
      .getByText(EXPECTED_MESSAGES.checkout.razorpayOption)
      .first();
    const codLabel = this.paymentRegion.getByText(EXPECTED_MESSAGES.checkout.codOption).first();
    const sameBilling = this.paymentRegion
      .getByText(EXPECTED_MESSAGES.checkout.billingSameOption)
      .first();
    const diffBilling = this.paymentRegion
      .getByText(EXPECTED_MESSAGES.checkout.billingDifferentOption)
      .first();

    await expect(razorpayLabel).toBeVisible();
    await expect(codLabel).toBeVisible();
    await expect(sameBilling).toBeVisible();
    await expect(diffBilling).toBeVisible();

    await this.actions.markVerified(razorpayLabel, 'Payment: Razorpay Secure');
    await this.actions.markVerified(codLabel, 'Payment: Cash on Delivery (COD)');
    await this.actions.markVerified(sameBilling, 'Billing Address Options');
  }

  public async openAndVerifyOrderSummary(params: {
    expectedTitle: string;
    expectedSize: string;
    expectedQty: number;
    expectedTotalAmount: number;
  }): Promise<CheckoutOrderSummarySnapshot> {
    if (await this.orderSummaryToggleButton.isVisible().catch(() => false)) {
      await this.actions.click(
        this.orderSummaryToggleButton,
        'Fabcoins, Gift Card & Order Summary Bar',
      );
    } else {
      await this.shoppingCartTable.scrollIntoViewIfNeeded();
      await this.actions.markVerified(
        this.shoppingCartTable,
        'Order Summary Panel (Desktop Expanded)',
      );
    }

    await expect(this.shoppingCartTable).toBeVisible();
    await expect(this.shoppingCartTable).toContainText(params.expectedTitle);
    await expect(this.shoppingCartTable).toContainText(params.expectedSize);
    await expect(this.shoppingCartTable).toContainText(String(params.expectedQty));
    await this.actions.markVerified(this.shoppingCartTable, 'Order Summary Item Details');

    await expect(this.costSummaryTable).toBeVisible();
    const subtotalRow = this.costSummaryTable.getByRole('row', { name: /Subtotal/i }).first();
    const totalRow = this.costSummaryTable.getByRole('row', { name: /^Total\b/i }).first();
    await expect(totalRow).toContainText(/INR/i);

    const subtotalValue = parseRupeeAmount(await subtotalRow.innerText());
    const totalText = (await totalRow.innerText()).replace(/\s+/g, ' ').trim();
    const totalValue = parseRupeeAmount(totalText);

    expect(totalValue).toBe(params.expectedTotalAmount);
    await this.actions.markVerified(totalRow, `Order Summary Total: ₹${totalValue}`);

    return {
      itemTitle: params.expectedTitle,
      itemVariant: params.expectedSize,
      itemQuantity: String(params.expectedQty),
      subtotalValue,
      totalText,
      totalValue,
    };
  }

  public async scrollToPayNowWithoutClicking(expectedTotalAmount: number): Promise<void> {
    await this.payNowButton.scrollIntoViewIfNeeded();
    await expect(this.payNowButton).toBeVisible();
    await expect(this.payNowButton).toContainText(/Pay now/i);

    const btnText = (await this.payNowButton.innerText()).replace(/\s+/g, ' ').trim();
    expect(parseRupeeAmount(btnText)).toBe(expectedTotalAmount);

    // Highlight only — strictly do NOT click Pay now
    await this.actions.markVerified(
      this.payNowButton,
      `Pay now ₹${expectedTotalAmount} (Verified, Not Clicked)`,
    );
  }
}
