import { expect, Locator, Page } from '@playwright/test';
import { ROUTE_PATTERNS } from '@config/routes.config';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import {
  CartBillDetailsSnapshot,
  CartProductBoxSnapshot,
} from '@app-types/cart-checkout.types';
import { CartItemSnapshot, QuickAddResult } from '@app-types/product.types';
import { BasePage } from '@pages/base.page';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { parsePriceRange, parseRupeeAmount } from '@utils/parsers/price.parser';

export class CartPage extends BasePage {
  public readonly heading: Locator;
  public readonly itemRows: Locator;
  public readonly billAside: Locator;
  public readonly pinCard: Locator;
  public readonly pinKnownBanner: Locator;
  public readonly pinChangeButton: Locator;
  public readonly pinInput: Locator;
  public readonly pinApplyButton: Locator;
  public readonly billBox: Locator;
  public readonly gstSection: Locator;
  public readonly gstCheckboxLabel: Locator;
  public readonly gstCheckboxInput: Locator;
  public readonly gstCard: Locator;
  public readonly gstinInput: Locator;
  public readonly gstBusinessNameInput: Locator;
  public readonly gstConfirmSaveButton: Locator;
  public readonly proceedToCheckoutButton: Locator;

  constructor(page: Page, highlighter: ElementHighlighter) {
    super(page, highlighter);
    this.heading = page.locator(SELECTORS.cartPage.heading).first();
    this.itemRows = page.locator(SELECTORS.cartPage.itemRow);
    this.billAside = page.locator(SELECTORS.cartPage.billAside).first();
    this.pinCard = page.locator(SELECTORS.cartPage.pinCard).first();
    this.pinKnownBanner = page.locator(SELECTORS.cartPage.pinKnownBanner).first();
    this.pinChangeButton = page.locator(SELECTORS.cartPage.pinChangeButton).first();
    this.pinInput = page.locator(SELECTORS.cartPage.pinInput).first();
    this.pinApplyButton = page.locator(SELECTORS.cartPage.pinApplyButton).first();
    this.billBox = page.locator(SELECTORS.cartPage.billBox).first();
    this.gstSection = page.locator(SELECTORS.cartPage.gstSection).first();
    this.gstCheckboxLabel = page.locator(SELECTORS.cartPage.gstCheckboxLabel).first();
    this.gstCheckboxInput = page.locator(SELECTORS.cartPage.gstCheckboxInput).first();
    this.gstCard = page.locator(SELECTORS.cartPage.gstCard).first();
    this.gstinInput = page.locator(SELECTORS.cartPage.gstinInput).first();
    this.gstBusinessNameInput = page.locator(SELECTORS.cartPage.gstBusinessNameInput).first();
    this.gstConfirmSaveButton = page.locator(SELECTORS.cartPage.gstConfirmSaveButton).first();
    this.proceedToCheckoutButton = page.locator(SELECTORS.cartPage.proceedToCheckoutButton).first();
  }

  public async waitForLoaded(expectedQty: number): Promise<void> {
    await this.expectUrlMatches(ROUTE_PATTERNS.cart);
    await expect(this.heading).toBeVisible();
    await expect(this.heading).toHaveText(EXPECTED_MESSAGES.bagHeadingPattern);
    await expect(this.heading).toContainText(`(${expectedQty})`);
    await this.actions.markVerified(this.heading, `Bag Header: Qty ${expectedQty}`);
  }

  public async readFirstItem(): Promise<CartItemSnapshot> {
    const item = this.itemRows.first();
    await expect(item).toBeVisible();
    await this.actions.markVerified(item, 'Shopping Bag Item Row');

    const title = (await item.locator(SELECTORS.cartPage.itemTitle).first().innerText()).trim();
    const optTexts = await item
      .locator(SELECTORS.cartPage.itemOptions)
      .evaluateAll((els) => els.map((e) => (e.textContent ?? '').trim()).filter(Boolean));
    const color = optTexts[0] ?? null;
    const size = optTexts[1] ?? null;

    const qtyText = (await item.locator(SELECTORS.cartPage.itemQtyValue).first().innerText()).trim();
    const quantity = Number.parseInt(qtyText, 10);

    const priceText = (await item.locator(SELECTORS.cartPage.itemPriceNow).first().innerText()).trim();
    const priceValue = parseRupeeAmount(priceText);

    return {
      title,
      color,
      size,
      quantity,
      priceText,
      priceValue,
    };
  }

  public async verifyItemMatchesQuickAdd(
    quickAdd: QuickAddResult,
    expectedQty: number,
  ): Promise<CartItemSnapshot> {
    await expect(this.itemRows).toHaveCount(1);
    const bagItem = await this.readFirstItem();

    expect(bagItem.quantity, `Expected bag quantity ${expectedQty}`).toBe(expectedQty);
    expect(bagItem.title.toLowerCase()).toBe(quickAdd.title.toLowerCase());
    expect(bagItem.size?.toUpperCase()).toBe(quickAdd.selectedSize.toUpperCase());

    const cardPriceRange = parsePriceRange(quickAdd.priceText);
    expect(
      bagItem.priceValue >= cardPriceRange.min && bagItem.priceValue <= cardPriceRange.max,
      `Bag price ₹${bagItem.priceValue} should match card price "${quickAdd.priceText}"`,
    ).toBeTruthy();

    return bagItem;
  }

  public async verifySingleItemMatchesPdp(params: {
    expectedTitle: string;
    expectedSize: string;
    expectedQuantity: number;
  }): Promise<CartItemSnapshot> {
    await expect(this.itemRows).toHaveCount(1);
    const bagItem = await this.readFirstItem();

    expect(bagItem.title.toLowerCase()).toBe(params.expectedTitle.toLowerCase());
    expect(bagItem.size?.toUpperCase()).toBe(params.expectedSize.toUpperCase());
    expect(bagItem.quantity).toBe(params.expectedQuantity);
    return bagItem;
  }

  public async verifyBagSubtotalEquals(expectedSubtotal: number): Promise<number> {
    await expect(this.billAside).toBeVisible();
    const billText = (await this.billAside.innerText()).replace(/\s+/g, ' ').trim();
    const mrpMatch = billText.match(EXPECTED_MESSAGES.pdp.totalMrpPattern);
    expect(mrpMatch, `Expected Total MRP in bill details, got "${billText}"`).toBeTruthy();

    const totalMrp = parseRupeeAmount(mrpMatch![1]);
    const discountMatch = billText.match(EXPECTED_MESSAGES.pdp.productDiscountPattern);
    const discount = discountMatch ? parseRupeeAmount(discountMatch[1]) : 0;
    const computedSubtotal = totalMrp - discount;

    expect(
      computedSubtotal,
      `Bag subtotal (Total MRP ₹${totalMrp} - Discount ₹${discount} = ₹${computedSubtotal}) should equal ₹${expectedSubtotal}`,
    ).toBe(expectedSubtotal);

    const totalAmountMatch = billText.match(EXPECTED_MESSAGES.pdp.totalAmountPattern);
    if (totalAmountMatch && /Delivery Fee\s*FREE/i.test(billText)) {
      expect(parseRupeeAmount(totalAmountMatch[1])).toBe(expectedSubtotal);
    }

    await this.actions.markVerified(this.billAside, `Bag Subtotal = ₹${computedSubtotal}`);
    return computedSubtotal;
  }

  public async verifyLeftProductBoxDetails(params: {
    expectedTitle: string;
    expectedColor: string;
    expectedSize: string;
    expectedQty: number;
    expectedUnitPrice: number;
  }): Promise<CartProductBoxSnapshot> {
    const item = this.itemRows.first();
    const headingBox = await this.expectBoundingBox(this.heading, 'My Shopping Bag heading');
    const itemBox = await this.expectBoundingBox(item, 'Left Cart Item box');
    const asideBox = await this.expectBoundingBox(this.billAside, 'Right Cart Summary aside');
    expect(itemBox.y, 'Product box should appear below My Shopping Bag heading').toBeGreaterThan(
      headingBox.y,
    );
    expect(itemBox.x, 'Product box should appear on the left of the right aside').toBeLessThan(
      asideBox.x,
    );

    const img = item.locator(SELECTORS.cartPage.itemImage).first();
    await expect(img).toBeVisible();
    const hasImage = await img.evaluate((el) => {
      const i = el as HTMLImageElement;
      return Boolean(i.getAttribute('src') || i.currentSrc);
    });
    expect(hasImage, 'Product image in cart box should have a valid src').toBeTruthy();

    const snapshot = await this.readFirstItem();
    expect(snapshot.title.toLowerCase()).toBe(params.expectedTitle.toLowerCase());
    expect(snapshot.color?.toLowerCase()).toBe(params.expectedColor.toLowerCase());
    expect(snapshot.size?.toUpperCase()).toBe(params.expectedSize.toUpperCase());
    expect(snapshot.quantity).toBe(params.expectedQty);
    expect(snapshot.priceValue).toBe(params.expectedUnitPrice);

    await expect(item.locator(SELECTORS.cartPage.itemQtyMinus).first()).toBeVisible();
    await expect(item.locator(SELECTORS.cartPage.itemQtyPlus).first()).toBeVisible();

    const returnNote = item.locator(SELECTORS.cartPage.itemReturnNote).first();
    await expect(returnNote).toBeVisible();
    await expect(returnNote).toContainText(EXPECTED_MESSAGES.cart.returnPolicyText);

    const heartBtn = item.locator(SELECTORS.cartPage.saveLaterButton).first();
    const binBtn = item.locator(SELECTORS.cartPage.removeItemButton).first();
    await expect(heartBtn).toBeVisible();
    await expect(binBtn).toBeVisible();

    const etaEl = item.locator(SELECTORS.cartPage.itemEtaNote).first();
    const etaText = (await etaEl.innerText().catch(() => '')).trim();

    await this.actions.markVerified(heartBtn, 'Save for Later Heart Icon');
    await this.actions.markVerified(binBtn, 'Remove Item Bin Icon');

    return {
      title: snapshot.title,
      color: snapshot.color,
      size: snapshot.size,
      quantity: snapshot.quantity,
      unitPriceText: snapshot.priceText,
      unitPriceValue: snapshot.priceValue,
      etaText,
      returnPolicyText: (await returnNote.innerText()).trim(),
      hasImage,
      hasHeartIcon: true,
      hasBinIcon: true,
    };
  }

  public async readAndVerifyBillDetails(params: {
    expectedQty: number;
    expectedUnitPrice: number;
    freeShippingThreshold: number;
  }): Promise<CartBillDetailsSnapshot> {
    const pinBox = await this.expectBoundingBox(this.pinCard, 'Deliver to / PIN card');
    const billBox = await this.expectBoundingBox(this.billBox, 'BILL DETAILS box');
    const gstBox = await this.expectBoundingBox(this.gstSection, 'Use GST invoice section');
    expect(billBox.y, 'BILL DETAILS should appear below Deliver to / PIN card').toBeGreaterThan(
      pinBox.y,
    );
    expect(billBox.y, 'BILL DETAILS should appear above Use GST invoice').toBeLessThan(gstBox.y);

    const billText = (await this.billBox.innerText()).replace(/\s+/g, ' ').trim();
    const mrpMatch = billText.match(EXPECTED_MESSAGES.pdp.totalMrpPattern);
    expect(mrpMatch, `Expected Total MRP inside BILL DETAILS, got "${billText}"`).toBeTruthy();
    const totalMrp = parseRupeeAmount(mrpMatch![1]);

    const discountMatch = billText.match(EXPECTED_MESSAGES.pdp.productDiscountPattern);
    const productDiscount = discountMatch ? parseRupeeAmount(discountMatch[1]) : 0;

    const deliveryMatch = billText.match(EXPECTED_MESSAGES.pdp.deliveryFeeLinePattern);
    expect(deliveryMatch, `Expected Delivery Fee inside BILL DETAILS, got "${billText}"`).toBeTruthy();
    const deliveryFeeText = deliveryMatch![1].trim();
    const isFreeDelivery = /^FREE$/i.test(deliveryFeeText);
    const deliveryFeeValue = isFreeDelivery ? 0 : parseRupeeAmount(deliveryFeeText);

    const totalMatch = billText.match(EXPECTED_MESSAGES.pdp.totalAmountPattern);
    expect(totalMatch, `Expected TOTAL AMOUNT inside BILL DETAILS, got "${billText}"`).toBeTruthy();
    const totalAmount = parseRupeeAmount(totalMatch![1]);

    expect(totalMrp).toBe(params.expectedUnitPrice * params.expectedQty);
    if (totalMrp >= params.freeShippingThreshold) {
      expect(isFreeDelivery, `Expected FREE delivery when Total MRP >= ₹${params.freeShippingThreshold}`).toBeTruthy();
    }
    expect(totalAmount).toBe(totalMrp - productDiscount + deliveryFeeValue);

    await this.actions.markVerified(this.billBox, `BILL DETAILS (Total ₹${totalAmount})`);
    return {
      totalMrp,
      productDiscount,
      deliveryFeeText,
      deliveryFeeValue,
      totalAmount,
    };
  }

  public async clickQuantityPlusAndVerify(
    expectedQty: number,
    expectedUnitPrice: number,
    freeShippingThreshold: number,
  ): Promise<CartBillDetailsSnapshot> {
    const plusBtn = this.itemRows.first().locator(SELECTORS.cartPage.itemQtyPlus).first();
    const qtyVal = this.itemRows.first().locator(SELECTORS.cartPage.itemQtyValue).first();

    await this.actions.click(plusBtn, 'Bag Quantity + Button');
    await expect(qtyVal).toHaveText(String(expectedQty));
    await expect(this.heading).toContainText(`(${expectedQty})`);

    const itemPriceText = (
      await this.itemRows.first().locator(SELECTORS.cartPage.itemPriceNow).first().innerText()
    ).trim();
    expect(parseRupeeAmount(itemPriceText)).toBe(expectedUnitPrice);

    await this.actions.markVerified(qtyVal, `Bag Qty = ${expectedQty}`);
    return this.readAndVerifyBillDetails({
      expectedQty,
      expectedUnitPrice,
      freeShippingThreshold,
    });
  }

  public async clickQuantityMinusAndVerify(
    expectedQty: number,
    expectedUnitPrice: number,
    freeShippingThreshold: number,
  ): Promise<CartBillDetailsSnapshot> {
    const minusBtn = this.itemRows.first().locator(SELECTORS.cartPage.itemQtyMinus).first();
    const qtyVal = this.itemRows.first().locator(SELECTORS.cartPage.itemQtyValue).first();

    await this.actions.click(minusBtn, 'Bag Quantity - Button');
    await expect(qtyVal).toHaveText(String(expectedQty));
    await expect(this.heading).toContainText(`(${expectedQty})`);

    await this.actions.markVerified(qtyVal, `Bag Qty = ${expectedQty}`);
    return this.readAndVerifyBillDetails({
      expectedQty,
      expectedUnitPrice,
      freeShippingThreshold,
    });
  }

  public async openOrActivatePinCodeInput(): Promise<void> {
    const changePinVisible = await this.pinChangeButton.isVisible().catch(() => false);
    if (changePinVisible) {
      await this.actions.click(this.pinChangeButton, 'Deliver To PIN Code Link');
    } else {
      await this.actions.click(this.pinInput, 'Cart PIN Code Input');
    }

    await expect(this.pinInput).toBeVisible();
    await expect(this.pinApplyButton).toBeVisible();
    await this.actions.markVerified(this.pinApplyButton, 'Cart PIN APPLY Button');
  }

  /**
   * Clears cached `failed` PIN ETA entries from `fi_cart_eta_v1` in sessionStorage
   * (fi-cart-eta.js aborts at 6s and caches failures for 5 minutes across memory and storage).
   */
  private async clearFailedCartEtaCache(): Promise<void> {
    await this.page
      .evaluate(() => {
        try {
          const raw = sessionStorage.getItem('fi_cart_eta_v1');
          if (!raw) return;
          const parsed = JSON.parse(raw) as Record<string, { state?: string }>;
          for (const key of Object.keys(parsed)) {
            if (parsed[key]?.state === 'failed') {
              delete parsed[key];
            }
          }
          sessionStorage.setItem('fi_cart_eta_v1', JSON.stringify(parsed));
        } catch {
          sessionStorage.removeItem('fi_cart_eta_v1');
        }
      })
      .catch(() => {});
  }

  public async applyPinCodeAndVerifyEta(pincode: string): Promise<string> {
    await this.actions.type(this.pinInput, pincode, 'Cart PIN Code Input');
    await this.actions.click(this.pinApplyButton, 'Cart PIN APPLY Button');

    const etaEl = this.itemRows.first().locator(SELECTORS.cartPage.itemEtaNote).first();
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await expect(etaEl).toContainText(EXPECTED_MESSAGES.cart.getItByPattern, { timeout: 10_000 });
        break;
      } catch (err) {
        if (attempt === maxAttempts) {
          throw err;
        }
        // Evict the 5-minute failed ETA cache and reload so fi-cart-eta.js resets its in-memory closure.
        await this.clearFailedCartEtaCache();
        await this.page.reload({ waitUntil: 'domcontentloaded' });
        await expect(this.heading).toBeVisible();
        await expect(this.itemRows.first()).toBeVisible();
        await expect(this.pinKnownBanner.or(this.pinInput).first()).toBeVisible();

        const hasAppliedPinBanner = await this.pinKnownBanner
          .innerText()
          .then((text) => text.includes(pincode))
          .catch(() => false);
        if (!hasAppliedPinBanner) {
          await this.openOrActivatePinCodeInput();
          await this.actions.type(this.pinInput, pincode, 'Retry Cart PIN Code Input');
          await this.actions.click(this.pinApplyButton, 'Retry Cart PIN APPLY Button');
        }
      }
    }

    const etaText = (await etaEl.innerText()).trim();
    const etaMatch = etaText.match(EXPECTED_MESSAGES.cart.getItByPattern);
    expect(etaMatch, `Expected "Get it by <date>" in product box, got "${etaText}"`).toBeTruthy();

    // Cart UI may show "Deliver to <PIN>." immediately or keep the input with the applied PIN until navigation
    const knownVisible = await this.pinKnownBanner.isVisible().catch(() => false);
    if (knownVisible) {
      await expect(this.pinKnownBanner).toContainText(`Deliver to ${pincode}`);
      await this.actions.markVerified(this.pinKnownBanner, `Deliver to ${pincode}.`);
    } else {
      await expect(this.pinInput).toHaveValue(pincode);
      await this.actions.markVerified(this.pinInput, `Applied PIN: ${pincode}`);
    }

    await this.actions.markVerified(etaEl, etaText);
    return etaMatch![1].trim();
  }

  public async tickUseGstInvoiceAndVerifyFields(): Promise<void> {
    await this.actions.click(this.gstCheckboxLabel, 'Use GST invoice Checkbox');
    await expect(this.gstCheckboxInput).toBeChecked();

    await expect(this.gstCard).toBeVisible();
    await expect(this.gstinInput).toBeVisible();
    await expect(this.gstinInput).toHaveAttribute('placeholder', EXPECTED_MESSAGES.cart.gstinPlaceholder);
    await expect(this.gstBusinessNameInput).toBeVisible();
    await expect(this.gstBusinessNameInput).toHaveAttribute(
      'placeholder',
      EXPECTED_MESSAGES.cart.gstBusinessPlaceholder,
    );
    await expect(this.gstConfirmSaveButton).toBeVisible();
    await expect(this.gstConfirmSaveButton).toContainText(EXPECTED_MESSAGES.cart.gstConfirmSaveText);

    await this.actions.markVerified(this.gstinInput, 'Enter GSTIN Field');
    await this.actions.markVerified(this.gstBusinessNameInput, 'Enter Business Name Field');
    await this.actions.markVerified(this.gstConfirmSaveButton, 'Confirm & Save Link');
  }

  public async untickUseGstInvoiceAndVerifyCheckoutButton(): Promise<void> {
    await this.actions.click(this.gstCheckboxLabel, 'Untick Use GST invoice');
    await expect(this.gstCheckboxInput).not.toBeChecked();
    await expect(this.gstCard).toBeHidden();

    const gstBox = await this.expectBoundingBox(this.gstCheckboxLabel, 'Use GST invoice checkbox');
    const checkoutBox = await this.expectBoundingBox(
      this.proceedToCheckoutButton,
      'PROCEED TO CHECKOUT button',
    );
    expect(
      checkoutBox.y,
      'PROCEED TO CHECKOUT should appear directly below Use GST invoice',
    ).toBeGreaterThan(gstBox.y);

    await this.actions.markVerified(this.proceedToCheckoutButton, 'PROCEED TO CHECKOUT Below GST');
  }

  public async clickProceedToCheckout(): Promise<void> {
    await this.actions.click(this.proceedToCheckoutButton, 'PROCEED TO CHECKOUT Button');
  }

  /**
   * Waits until the rendered `.fi-item[data-key]` matches the live `/cart.js` item key.
   */
  private async waitForFirstItemKeySyncedWithCartApi(): Promise<void> {
    const firstItem = this.itemRows.first();
    await expect
      .poll(
        async () => {
          const domKey = await firstItem.getAttribute('data-key').catch(() => null);
          const apiKey = await this.page
            .evaluate(async () => {
              try {
                const res = await fetch('/cart.js', { cache: 'no-store' });
                if (!res.ok) return null;
                const data = (await res.json()) as { items?: Array<{ key?: string }> };
                return data.items?.[0]?.key ?? null;
              } catch {
                return null;
              }
            })
            .catch(() => null);
          return Boolean(domKey && apiKey && domKey === apiKey);
        },
        {
          message: 'Cart item DOM data-key did not sync with live /cart.js key',
          timeout: 10_000,
          intervals: [250, 400, 600],
        },
      )
      .toBe(true);
  }

  public async clickBinIconAndVerifyEmptyBag(
    expectedEmptyMsg: string,
    expectedContinueText: string,
  ): Promise<void> {
    await this.page.waitForLoadState('load', { timeout: 6_000 }).catch(() => {});
    const cartRoot = this.page.locator(SELECTORS.cartPage.root).first();

    for (let attempt = 0; attempt < 2; attempt++) {
      if (await cartRoot.count()) {
        await expect(cartRoot).not.toHaveClass(/is-busy/, { timeout: 10_000 });
      }
      const binBtn = this.itemRows.first().locator(SELECTORS.cartPage.removeItemButton).first();
      await expect(binBtn).toBeVisible();
      await expect(binBtn).toBeEnabled();

      const changeResponsePromise = this.page
        .waitForResponse(
          (res) => res.url().includes('/cart/change.js') && res.request().method() === 'POST',
          { timeout: 10_000 },
        )
        .catch(() => null);
      const sectionRefreshPromise = this.page
        .waitForResponse(
          (res) => res.url().includes('/cart?section_id='),
          { timeout: 10_000 },
        )
        .catch(() => null);

      await this.actions.click(binBtn, 'Remove Item Bin Icon');
      const changeResponse = await changeResponsePromise;
      await sectionRefreshPromise;

      if (!changeResponse || changeResponse.status() < 400) {
        break;
      }

      // Returning from Checkout rotates the line-item key via _payment_breakup; wait for
      // fi-cart's post-change refresh() to sync DOM data-key before retrying the bin click.
      if (await cartRoot.count()) {
        await expect(cartRoot).not.toHaveClass(/is-busy/, { timeout: 10_000 });
      }
      await this.waitForFirstItemKeySyncedWithCartApi();
    }

    await expect(this.itemRows).toHaveCount(0);
    const emptyMsg = this.page.locator(SELECTORS.cartPage.emptyBagMessage).first();
    await expect(emptyMsg).toBeVisible();
    await expect(emptyMsg).toContainText(expectedEmptyMsg);
    await this.actions.markVerified(emptyMsg, expectedEmptyMsg);

    const continueBtn = this.page.locator(SELECTORS.cartPage.continueShoppingButton).first();
    await expect(continueBtn).toBeVisible();
    await expect(continueBtn).toContainText(expectedContinueText);
    await this.actions.markVerified(continueBtn, expectedContinueText);
  }
}
