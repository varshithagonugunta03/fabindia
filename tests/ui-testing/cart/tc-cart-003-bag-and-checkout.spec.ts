// spec: specs/cart-and-checkout.plan.md
// seed: tests/seed.spec.ts
import { TC_CART_003_DATA } from '@data/cart/tc-cart-003.data';
import { expect, test } from '@fixtures/pages.fixture';

test.describe('Shopping Bag & Checkout', () => {
  test(
    `${TC_CART_003_DATA.testCaseId}: ${TC_CART_003_DATA.title}`,
    async ({ productDetailPage, cartPage, checkoutPage, testDataCleaner }, testInfo) => {
      const data = TC_CART_003_DATA;

      let step1UnitPrice = 0;
      let step5UnitPrice = 0;
      let step8TotalAmount = 0;

      await test.step('Step 1: Open product URL and verify product title and ₹ price', async () => {
        const pdpSummary = await productDetailPage.openAndVerifyTitleAndPrice(
          data.productUrl,
          data.expectedProductTitle,
        );
        step1UnitPrice = pdpSummary.priceValue;
        testInfo.annotations.push({
          type: 'Step 1 - Product Price',
          description: `Price = ${pdpSummary.priceText}`,
        });
      });

      await test.step('Step 2: Select size M and verify M shows as selected', async () => {
        await productDetailPage.selectSizeAndVerifySelected(data.targetSize);
      });

      await test.step('Step 3: Click ADD TO BAG (qty 1) and verify header bag icon shows 1', async () => {
        await productDetailPage.clickAddToBagAndVerifyAdded(data.initialQuantity);
      });

      await test.step('Step 4: Click bag icon in header and verify My Shopping Bag (1) opens', async () => {
        await productDetailPage.cartDrawer.closeIfOpen();
        await productDetailPage.header.clickBagIcon();
        await cartPage.waitForLoaded(data.initialQuantity);
      });

      await test.step('Step 5: Verify left product box details (image, Blue · M, qty – 1 +, price, return note, heart & bin icons)', async () => {
        const box = await cartPage.verifyLeftProductBoxDetails({
          expectedTitle: data.expectedProductTitle,
          expectedColor: 'Blue',
          expectedSize: data.targetSize,
          expectedQty: data.initialQuantity,
          expectedUnitPrice: step1UnitPrice,
        });
        step5UnitPrice = box.unitPriceValue;
        testInfo.annotations.push({
          type: 'Step 5 - Cart Product Box',
          description: `Qty = ${box.quantity}, Item price = ${box.unitPriceText}`,
        });
      });

      await test.step('Step 6: Verify BILL DETAILS box (Total MRP, Delivery Fee FREE >= ₹999, TOTAL AMOUNT)', async () => {
        const bill = await cartPage.readAndVerifyBillDetails({
          expectedQty: data.initialQuantity,
          expectedUnitPrice: step5UnitPrice,
          freeShippingThreshold: data.freeShippingThreshold,
        });
        testInfo.annotations.push({
          type: 'Step 6 - Initial Bill Details',
          description: `Total MRP = ₹${bill.totalMrp}, Delivery Fee = ${bill.deliveryFeeText}, TOTAL AMOUNT = ₹${bill.totalAmount}`,
        });
      });

      await test.step('Step 7: Click + in quantity box; verify qty 2, My Shopping Bag (2), and 2× Total MRP / TOTAL AMOUNT', async () => {
        await cartPage.clickQuantityPlusAndVerify(
          data.incrementedQuantity,
          step5UnitPrice,
          data.freeShippingThreshold,
        );
      });

      await test.step('Step 8: Click – in quantity box; verify qty 1, My Shopping Bag (1), and TOTAL AMOUNT matches unit price', async () => {
        const bill = await cartPage.clickQuantityMinusAndVerify(
          data.decrementedQuantity,
          step5UnitPrice,
          data.freeShippingThreshold,
        );
        step8TotalAmount = bill.totalAmount;
      });

      await test.step('Step 9: Locate/activate PIN code input above BILL DETAILS with APPLY button', async () => {
        await cartPage.openOrActivatePinCodeInput();
      });

      await test.step('Step 10: Enter PIN 560001 and click APPLY; verify delivery ETA "Get it by <date>"', async () => {
        const etaDate = await cartPage.applyPinCodeAndVerifyEta(data.pincode);
        testInfo.annotations.push({
          type: 'Step 10 - Delivery Date',
          description: `Date = ${etaDate}`,
        });
      });

      await test.step('Step 11: Tick Use GST invoice and verify GSTIN, Business Name, and Confirm & Save appear', async () => {
        await cartPage.tickUseGstInvoiceAndVerifyFields();
      });

      await test.step('Step 12: Untick Use GST invoice and verify PROCEED TO CHECKOUT shows directly below it', async () => {
        await cartPage.untickUseGstInvoiceAndVerifyCheckoutButton();
      });

      await test.step('Step 13: Click PROCEED TO CHECKOUT and verify logo, Contact (Sign in, Email), and summary bar', async () => {
        await cartPage.clickProceedToCheckout();
        await checkoutPage.waitForLoaded();
        await checkoutPage.verifyHeaderContactAndSummaryBar(step8TotalAmount);
      });

      await test.step('Step 14: Verify Delivery section fields below Contact', async () => {
        await checkoutPage.verifyDeliverySection();
      });

      await test.step('Step 15: Verify Shipping method section prompt below Delivery', async () => {
        await checkoutPage.verifyShippingMethodSection();
      });

      await test.step('Step 16: Verify Payment section (encrypted note, Razorpay, COD, and Billing address options)', async () => {
        await checkoutPage.verifyPaymentSection();
      });

      await test.step('Step 17: Verify Fabcoins, Gift Card & Order Summary shows item, Total 1 item, and INR amount matching Step 8', async () => {
        const summary = await checkoutPage.openAndVerifyOrderSummary({
          expectedTitle: data.expectedProductTitle,
          expectedSize: data.targetSize,
          expectedQty: data.decrementedQuantity,
          expectedTotalAmount: step8TotalAmount,
        });
        testInfo.annotations.push({
          type: 'Step 17 - Checkout Total',
          description: `Total = ${summary.totalText}`,
        });
      });

      await test.step('Step 18: Scroll to bottom and verify Pay now button with matching total (do NOT click Pay now)', async () => {
        await checkoutPage.scrollToPayNowWithoutClicking(step8TotalAmount);
      });

      await test.step('Step 19: Press browser Back button and verify My Shopping Bag (1) shows with product box on left', async () => {
        await checkoutPage.goBack();
        await cartPage.waitForLoaded(data.decrementedQuantity);
        await expect(cartPage.itemRows.first()).toBeVisible();
      });

      await test.step('Step 20: Click bin icon on product box and verify empty bag message and CONTINUE SHOPPING', async () => {
        await cartPage.clickBinIconAndVerifyEmptyBag(
          data.expectedEmptyBagMessage,
          data.expectedContinueShoppingText,
        );
      });

      await test.step('Cleanup: Verify zero cart items and reset browser storage/cookies for repeat runs', async () => {
        const cleanupReport = await testDataCleaner.cleanupAfterTest({
          phase: 'post-test',
          preferUiCartRemoval: false,
        });
        expect(cleanupReport.cartItemsAfter).toBe(0);
        await testInfo.attach('post-test-cleanup-report', {
          body: JSON.stringify(cleanupReport, null, 2),
          contentType: 'application/json',
        });
      });
    },
  );
});
