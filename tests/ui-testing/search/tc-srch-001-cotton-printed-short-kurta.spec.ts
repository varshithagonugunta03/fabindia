// spec: specs/search-and-plp.plan.md
// seed: tests/seed.spec.ts
import { TC_SRCH_001_DATA } from '@data/search/tc-srch-001.data';
import { expect, test } from '@fixtures/pages.fixture';
import { DiscountValidationResult, QuickAddResult } from '@app-types/product.types';
import { assertNonDecreasingCardPrices } from '@utils/assertions/grid-layout.assert';

test.describe('Search & Product Listing (PLP)', () => {
  test(
    `${TC_SRCH_001_DATA.testCaseId}: ${TC_SRCH_001_DATA.title}`,
    async ({ homePage, searchResultsPage, cartPage, testDataCleaner }, testInfo) => {
      const data = TC_SRCH_001_DATA;

      let initialTotalItems = 0;
      let filteredItemsCountM = 0;
      let discountDetails: DiscountValidationResult;
      let quickAddResult: QuickAddResult;

      await test.step('Step 1: Open Fabindia URL and verify header logo and top shipping banner', async () => {
        await homePage.openAndVerify(data.targetUrl);
      });

      await test.step('Step 2: Click header Search field and verify overlay opens with cursor and × button', async () => {
        await homePage.header.clickSearchField();
        await homePage.searchOverlay.expectOpenWithFocusedInputAndCloseButton();
      });

      await test.step('Step 3: Type partial keyword "chander" and verify suggestion panel sections', async () => {
        await homePage.searchOverlay.typePartialKeyword(data.partialKeyword);
        const viewAllCount = await homePage.searchOverlay.verifySuggestionSections();
        testInfo.annotations.push({
          type: 'Step 3 - Suggestion Panel',
          description: `View all (${viewAllCount}) products`,
        });
      });

      await test.step('Step 4: Scroll TOP PRODUCTS carousel to the right', async () => {
        const outcome = await homePage.searchOverlay.scrollTopProductsCarouselRight();
        testInfo.annotations.push({
          type: 'Step 4 - Top Products Carousel',
          description: `items=${outcome.itemCount}, scrollable=${outcome.wasScrollable}, scrollLeft: ${outcome.scrollLeftBefore} -> ${outcome.scrollLeftAfter}`,
        });
      });

      await test.step('Step 5: Click × in the search field and verify overlay closes to homepage', async () => {
        await homePage.searchOverlay.clickCloseButton();
        await homePage.expectHomepageShowingAfterOverlayClose();
      });

      await test.step('Step 6: Search full keyword "Cotton Printed Short Kurta" and verify Home / Search breadcrumb', async () => {
        await homePage.header.clickSearchField();
        await homePage.searchOverlay.expectOpenWithFocusedInputAndCloseButton();
        await homePage.searchOverlay.typeKeywordAndSubmit(data.fullKeyword);
        await searchResultsPage.waitForResultsReady();
        await searchResultsPage.verifyBreadcrumbs();
      });

      await test.step('Step 7: Read results header count (N items) and verify Filter, 4 / row, and Sort controls', async () => {
        const headerSummary = await searchResultsPage.readAndVerifyResultsHeader(data.fullKeyword);
        initialTotalItems = headerSummary.itemCount;
        expect(initialTotalItems).toBeGreaterThan(0);

        await searchResultsPage.verifyToolbarDefaults(data.defaultDensity, data.expectedDefaultSort);
        testInfo.annotations.push({
          type: 'Step 7 - Results Header',
          description: `N = ${initialTotalItems}`,
        });
      });

      await test.step('Step 8: Check first 8 product cards show image, title containing "Kurta", and ₹ price', async () => {
        const cards = await searchResultsPage.productCards.readFirstNCards(data.cardsToInspectCount);
        for (const card of cards) {
          expect(card.hasVisibleImage, `Card #${card.index + 1} image should be visible`).toBeTruthy();
          expect(
            card.title.toLowerCase(),
            `Card #${card.index + 1} title "${card.title}" should contain "Kurta"`,
          ).toContain('kurta');
          expect(card.currentPriceText, `Card #${card.index + 1} should display ₹ price`).toContain('₹');
        }
      });

      await test.step('Step 9: Find a discounted card and verify sale price, strikethrough original price, and badge % math (±₹1)', async () => {
        discountDetails = await searchResultsPage.productCards.findAndVerifyDiscountedCard(
          data.discountToleranceRupees,
        );
        testInfo.annotations.push({
          type: 'Step 9 - Discount Validation',
          description:
            `Card #${discountDetails.cardIndex + 1} ("${discountDetails.title}"): ` +
            `Badge = ${discountDetails.badgePercent}%, Sale = ₹${discountDetails.salePrice}, Original = ₹${discountDetails.originalPrice}`,
        });
      });

      await test.step('Step 10: Hover over first product card and verify size chips XS S M L XL and ADD button appear', async () => {
        await searchResultsPage.productCards.hoverAndVerifyDefaultQuickAdd(
          0,
          data.expectedDefaultSizes,
        );
      });

      await test.step('Step 11: Click Sort by: Relevancy and pick "Price: Low to High"', async () => {
        await searchResultsPage.selectSortOption(data.sortOption);
      });

      await test.step('Step 12: Compare prices of first 8 cards go up from left to right, row by row', async () => {
        const sortedCards = await searchResultsPage.productCards.readFirstNCards(
          data.cardsToInspectCount,
        );
        assertNonDecreasingCardPrices(sortedCards);
      });

      await test.step('Step 13: Drag 4 / row slider to left end and verify 3 / row layout', async () => {
        await searchResultsPage.dragDensitySliderToLeft(data.targetDensity);
      });

      await test.step('Step 14: Click Filter, expand COLOR, and verify colour list with counts', async () => {
        await searchResultsPage.openFilterDrawer();
        await searchResultsPage.filterDrawer.expandFacetGroup(data.filterGroup);
      });

      await test.step('Step 15: Tick Blue and click APPLY; verify drawer closes, (M items), Blue × chip, and Filter (1)', async () => {
        const colorGroup = await searchResultsPage.filterDrawer.expandFacetGroup(data.filterGroup);
        const expectedColorCount = await searchResultsPage.filterDrawer.selectOptionAndApply(
          colorGroup,
          data.filterColor,
        );

        await searchResultsPage.verifyActiveFilterChipAndCount(data.filterColor, 1);
        const filteredHeader = await searchResultsPage.readAndVerifyResultsHeader(data.fullKeyword);
        filteredItemsCountM = filteredHeader.itemCount;
        expect(filteredItemsCountM).toBe(expectedColorCount);

        testInfo.annotations.push({
          type: 'Step 15 - Filtered Count',
          description: `M = ${filteredItemsCountM}`,
        });
      });

      await test.step('Step 16: Check first 8 filtered cards show a Blue product', async () => {
        await searchResultsPage.verifyFirstNFilteredCardsShowColor(
          data.cardsToInspectCount,
          data.filterColor,
        );
      });

      await test.step('Step 17: Press browser Back button and verify Blue filter is removed', async () => {
        await searchResultsPage.goBack();
        await searchResultsPage.waitForResultsReady();
        await searchResultsPage.verifyFilterRemoved(data.filterColor);
      });

      await test.step('Step 18: Press Forward then refresh with F5; verify Blue filter, sort, and M count persist', async () => {
        await searchResultsPage.goForward();
        await searchResultsPage.waitForResultsReady();
        await searchResultsPage.refreshWithF5();
        await searchResultsPage.verifySortAndColorPersistAfterForwardAndReload({
          sortOption: data.sortOption,
          colorName: data.filterColor,
          expectedCountFromStep15: filteredItemsCountM,
          queryText: data.fullKeyword,
        });
      });

      await test.step('Step 19: Hover over first filtered card, pick size, click ADD, and verify bag count shows 1', async () => {
        quickAddResult = await searchResultsPage.productCards.hoverPickSizeAndQuickAdd({
          cardIndex: 0,
          preferredSize: data.preferredSize,
          allowFallbackSize: data.allowFallbackSizeIfUnavailable,
        });

        if (quickAddResult.usedFallbackSize) {
          testInfo.annotations.push({
            type: 'Step 19 - Live Inventory Fallback',
            description:
              `Preferred size "${quickAddResult.requestedSize}" unavailable on card 1 ("${quickAddResult.title}"); ` +
              `selected "${quickAddResult.selectedSize}" from [${quickAddResult.availableSizes.join(', ')}]`,
          });
        }

        const drawerOpened = await searchResultsPage.cartDrawer.verifyAddedConfirmationIfOpen();
        const cardAddedState = await searchResultsPage.productCards.expectAddedIndicatorOnCard(0);
        expect(
          drawerOpened || cardAddedState,
          'Expected either "My Shopping Bag (1)" drawer confirmation or added card state',
        ).toBeTruthy();

        await searchResultsPage.header.verifyBagCount(data.expectedBagQuantity);
      });

      await test.step('Step 20: Click bag icon in header and verify item name, size, price, and qty = 1', async () => {
        await searchResultsPage.cartDrawer.closeIfOpen();
        await searchResultsPage.header.clickBagIcon();
        await cartPage.waitForLoaded(data.expectedBagQuantity);
        await cartPage.verifyItemMatchesQuickAdd(quickAddResult, data.expectedBagQuantity);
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
