// spec: specs/pdp.plan.md
// seed: tests/seed.spec.ts
import { TC_PDP_002_DATA } from '@data/pdp/tc-pdp-002.data';
import { expect, test } from '@fixtures/pages.fixture';

test.describe('Product Detail Page (PDP)', () => {
  test(
    `${TC_PDP_002_DATA.testCaseId}: ${TC_PDP_002_DATA.title}`,
    async ({ productDetailPage, cartPage, testDataCleaner }, testInfo) => {
      const data = TC_PDP_002_DATA;

      let unitPriceValue = 0;
      let inchTableValues: string[] = [];

      await test.step('Step 1: Open product URL and verify Home / All Products / Product breadcrumb', async () => {
        await productDetailPage.openAndVerifyBreadcrumb(
          data.productUrl,
          data.expectedBreadcrumbProduct,
        );
      });

      await test.step('Step 2: Check right-side product info block (craft label, title, ₹ price, MRP text)', async () => {
        const summary = await productDetailPage.verifyProductInfoBlock(
          data.expectedCraftLabel,
          data.expectedProductTitle,
          data.expectedTaxNote,
        );
        unitPriceValue = summary.priceValue;
        testInfo.annotations.push({
          type: 'Step 2 - Product Price',
          description: `Price = ${summary.priceText}`,
        });
      });

      await test.step('Step 3: Check COLOR swatch, SIZE options XS–XXL, Size Guide link, and out-of-stock strikethrough', async () => {
        const sizeCheck = await productDetailPage.verifyColorAndSizeSections(data.expectedSizes);
        testInfo.annotations.push({
          type: 'Step 3 - Out-of-stock Sizes',
          description:
            sizeCheck.outOfStockSizes.length > 0
              ? `Out-of-stock sizes = ${sizeCheck.outOfStockSizes.join(', ')}`
              : 'Out-of-stock sizes = none',
        });
      });

      await test.step('Step 4: Click Size Guide and verify tabs, chart columns, and inches note', async () => {
        await productDetailPage.openSizeGuide();
        inchTableValues = await productDetailPage.sizeGuideDrawer.expectOpenWithSizeChart(
          data.expectedSizeChartColumns,
          data.expectedInchesNote,
        );
      });

      await test.step('Step 5: Click CM / INCHES toggle and verify values convert to centimetres', async () => {
        await productDetailPage.sizeGuideDrawer.toggleUnitToCm(inchTableValues);
      });

      await test.step('Step 6: Click HOW TO MEASURE tab and verify body diagram, 4 points, fit tip, and disabled ADD TO BAG', async () => {
        await productDetailPage.sizeGuideDrawer.openAndVerifyHowToMeasure(
          data.expectedMeasuringPoints,
          data.expectedFitTipNote,
        );
      });

      await test.step('Step 7: Click × on size guide panel and verify it closes to the product page', async () => {
        await productDetailPage.sizeGuideDrawer.close();
      });

      await test.step('Step 8: Verify quantity – button is disabled at starting qty 1', async () => {
        await productDetailPage.verifyMinusDisabledAtStartingQty(1);
      });

      await test.step('Step 9: Click + twice and verify quantity changes to 3', async () => {
        await productDetailPage.incrementQuantity(2, 3);
      });

      await test.step('Step 10: Click – once and verify quantity changes to 2', async () => {
        await productDetailPage.decrementQuantity(1, data.targetQuantity);
      });

      await test.step('Step 11: Activate PIN code check next to Deliver to and verify input and APPLY button', async () => {
        await productDetailPage.openOrActivatePinCodeField();
      });

      await test.step('Step 12: Type invalid PIN "12345", click APPLY, and verify red validation message', async () => {
        await productDetailPage.submitInvalidPinAndVerifyError(
          data.invalidPincode,
          data.expectedInvalidPincodeMessage,
        );
      });

      await test.step('Step 13: Clear PIN field, check "560001", and verify delivery date & Cash on Delivery', async () => {
        const pinResult = await productDetailPage.clearAndApplyValidPin(data.validPincode);
        testInfo.annotations.push({
          type: 'Step 13 - Delivery Estimate',
          description: `Date = ${pinResult.deliveryDate}`,
        });
      });

      await test.step('Step 14: Scroll down to Product Details and verify SPECIFICATIONS keys and See More link', async () => {
        await productDetailPage.scrollAndVerifySpecifications(data.expectedSpecificationKeys);
      });

      await test.step('Step 15: Verify right column shows DESCRIPTION and CRAFT DETAILS paragraphs next to SPECIFICATIONS', async () => {
        await productDetailPage.verifyDescriptionAndCraftDetailsColumn();
      });

      await test.step('Step 16: Scroll back up and click ADD TO BAG without picking a size; verify prompt appears', async () => {
        await productDetailPage.scrollBackUpAndClickAddToBagExpectSizePrompt();
      });

      await test.step('Step 17: Click size M and verify M shows as selected', async () => {
        await productDetailPage.selectSizeAndVerifySelected(data.targetSize);
      });

      await test.step('Step 18: Click ADD TO BAG with qty 2; verify added message and header bag icon shows 2', async () => {
        await productDetailPage.clickAddToBagAndVerifyAdded(data.targetQuantity);
      });

      await test.step('Step 19: Click bag icon in header and verify product title, size M, and quantity 2', async () => {
        await productDetailPage.cartDrawer.closeIfOpen();
        await productDetailPage.header.clickBagIcon();
        await cartPage.waitForLoaded(data.targetQuantity);
        await cartPage.verifySingleItemMatchesPdp({
          expectedTitle: data.expectedProductTitle,
          expectedSize: data.targetSize,
          expectedQuantity: data.targetQuantity,
        });
      });

      await test.step('Step 20: Check bag subtotal equals 2 × unit price from Step 2', async () => {
        const expectedSubtotal = unitPriceValue * data.targetQuantity;
        const actualSubtotal = await cartPage.verifyBagSubtotalEquals(expectedSubtotal);
        testInfo.annotations.push({
          type: 'Step 20 - Bag Subtotal',
          description: `Subtotal = ₹${actualSubtotal} (2 × ₹${unitPriceValue})`,
        });
      });

      await test.step('Cleanup: Remove added items from bag and reset session test data', async () => {
        const cleanupReport = await testDataCleaner.cleanupAfterTest({
          phase: 'post-test',
          preferUiCartRemoval: true,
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
