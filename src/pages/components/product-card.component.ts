import { expect, Locator, Page } from '@playwright/test';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import {
  DiscountValidationResult,
  ProductCardSnapshot,
  QuickAddResult,
} from '@app-types/product.types';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';
import { parsePriceRange, validateDiscountCalculation } from '@utils/parsers/price.parser';

export class ProductCardComponent {
  private readonly actions: HighlightedActions;
  public readonly allCards: Locator;

  constructor(
    private readonly page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
    this.allCards = page.locator(SELECTORS.searchResults.productCard);
  }

  public cardAt(index: number): Locator {
    return this.allCards.nth(index);
  }

  public async readCardSnapshot(index: number, highlightCard = false): Promise<ProductCardSnapshot> {
    const card = this.cardAt(index);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();

    if (highlightCard) {
      await this.actions.markVerified(card, `Product Card #${index + 1}`);
    }

    const title = (await card.locator(SELECTORS.productCard.title).first().innerText()).trim();
    const href = (await card.locator(SELECTORS.productCard.link).first().getAttribute('href')) ?? '';

    const img = card.locator(SELECTORS.productCard.image).first();
    const hasVisibleImage = await img.isVisible().catch(() => false);
    const hasLoadedImage = hasVisibleImage
      ? await img
          .evaluate((el) => {
            const imageEl = el as HTMLImageElement;
            return Boolean(imageEl.getAttribute('src') || imageEl.currentSrc);
          })
          .catch(() => false)
      : false;

    const currentPriceText = (
      await card.locator(SELECTORS.productCard.currentPrice).first().innerText()
    ).trim();
    const currentPriceRange = parsePriceRange(currentPriceText);

    const compareEl = card.locator(SELECTORS.productCard.comparePrice).first();
    const compareVisible = await compareEl.isVisible().catch(() => false);
    const comparePriceText = compareVisible ? (await compareEl.innerText()).trim() : null;
    const comparePriceValue = comparePriceText ? parsePriceRange(comparePriceText).min : null;

    const saleBadgeEl = card.locator(SELECTORS.productCard.saleBadge).first();
    const badgeVisible = await saleBadgeEl.isVisible().catch(() => false);
    const discountBadgeText = badgeVisible ? (await saleBadgeEl.innerText()).trim() : null;
    const discountMatch = discountBadgeText?.match(EXPECTED_MESSAGES.discountBadgePattern);
    const discountPercentage = discountMatch ? Number.parseInt(discountMatch[1], 10) : null;

    const selectedDot = card.locator(SELECTORS.productCard.selectedColorDot).first();
    const selectedColor = (await selectedDot.isVisible().catch(() => false))
      ? await selectedDot.getAttribute('title')
      : null;

    const availableColors = await card
      .locator(SELECTORS.productCard.colorDots)
      .evaluateAll((dots) =>
        dots.map((d) => d.getAttribute('title')).filter((v): v is string => Boolean(v)),
      );

    return {
      index,
      title,
      href,
      hasVisibleImage: hasVisibleImage && hasLoadedImage,
      currentPriceText,
      currentPriceRange,
      comparePriceText,
      comparePriceValue,
      discountBadgeText,
      discountPercentage,
      selectedColor,
      availableColors,
    };
  }

  public async readFirstNCards(count: number, highlightEach = true): Promise<ProductCardSnapshot[]> {
    const total = await this.allCards.count();
    expect(total, `Expected at least ${count} product cards`).toBeGreaterThanOrEqual(count);

    const snapshots: ProductCardSnapshot[] = [];
    for (let i = 0; i < count; i += 1) {
      snapshots.push(await this.readCardSnapshot(i, highlightEach));
    }
    return snapshots;
  }

  public async findAndVerifyDiscountedCard(toleranceRupees: number): Promise<DiscountValidationResult> {
    const total = await this.allCards.count();
    for (let i = 0; i < total; i += 1) {
      const card = this.cardAt(i);
      const badge = card.locator(SELECTORS.productCard.saleBadge).first();
      const compare = card.locator(SELECTORS.productCard.comparePrice).first();

      const hasBadge = await badge.isVisible().catch(() => false);
      const hasCompare = await compare.isVisible().catch(() => false);
      if (!hasBadge || !hasCompare) continue;

      await card.scrollIntoViewIfNeeded();
      await this.actions.markVerified(card, `Discounted Card #${i + 1}`);

      const title = (await card.locator(SELECTORS.productCard.title).first().innerText()).trim();
      const badgeText = (await badge.innerText()).trim();
      const currentEl = card.locator(SELECTORS.productCard.currentPrice).first();
      const salePriceText = (await currentEl.innerText()).trim();
      const originalPriceText = (await compare.innerText()).trim();

      const currentBox = await currentEl.boundingBox();
      const compareBox = await compare.boundingBox();
      if (currentBox && compareBox) {
        expect(
          currentBox.x,
          'Sale price should appear before original strikethrough price',
        ).toBeLessThan(compareBox.x);
      }

      const hasStrikethroughStyle = await compare.evaluate((el) => {
        const tagMatches = el.tagName === 'S' || el.tagName === 'DEL';
        const line = getComputedStyle(el).textDecorationLine;
        return tagMatches || line.includes('line-through');
      });

      return validateDiscountCalculation({
        cardIndex: i,
        title,
        badgeText,
        salePriceText,
        originalPriceText,
        hasStrikethroughStyle,
        toleranceRupees,
      });
    }

    throw new Error('No product card with a discount badge and strikethrough original price was found.');
  }

  public async hoverAndVerifyDefaultQuickAdd(
    cardIndex: number,
    expectedSizes: string[],
  ): Promise<string[]> {
    const card = this.cardAt(cardIndex);
    await this.actions.hover(card, `Product Card #${cardIndex + 1}`);

    const quickAddPanel = card.locator(SELECTORS.productCard.quickAddPanel).first();
    await expect(quickAddPanel).toBeVisible();

    const sizeButtons = quickAddPanel.locator(SELECTORS.productCard.quickAddSizeButtons);
    await expect(sizeButtons.first()).toBeVisible();

    const renderedSizes = await sizeButtons.evaluateAll((buttons) =>
      buttons.map((b) => (b.getAttribute('data-size-value') ?? b.textContent ?? '').trim()),
    );

    for (const expectedSize of expectedSizes) {
      expect(
        renderedSizes,
        `Expected size chip "${expectedSize}" on hovered card #${cardIndex + 1}`,
      ).toContain(expectedSize);
    }

    const addButton = quickAddPanel.locator(SELECTORS.productCard.quickAddButton).first();
    await expect(addButton).toBeVisible();
    await this.actions.markVerified(quickAddPanel, 'Quick-Add Sizes & ADD Button');

    return renderedSizes;
  }

  public async hoverPickSizeAndQuickAdd(params: {
    cardIndex: number;
    preferredSize: string;
    allowFallbackSize: boolean;
  }): Promise<QuickAddResult> {
    const card = this.cardAt(params.cardIndex);
    const snapshot = await this.readCardSnapshot(params.cardIndex, false);

    await this.actions.hover(card, `Filtered Card #${params.cardIndex + 1}`);
    const quickAddPanel = card.locator(SELECTORS.productCard.quickAddPanel).first();
    await expect(quickAddPanel).toBeVisible();

    const sizeButtons = quickAddPanel.locator(SELECTORS.productCard.quickAddSizeButtons);
    await expect(sizeButtons.first()).toBeVisible();

    const availableSizes = await sizeButtons.evaluateAll((buttons) =>
      buttons
        .filter((b) => !(b as HTMLButtonElement).disabled)
        .map((b) => (b.getAttribute('data-size-value') ?? b.textContent ?? '').trim()),
    );

    expect(
      availableSizes.length,
      `Card #${params.cardIndex + 1} ("${snapshot.title}") has no in-stock quick-add sizes`,
    ).toBeGreaterThan(0);

    let chosenSize = params.preferredSize;
    let usedFallbackSize = false;

    const preferredBtn = quickAddPanel
      .locator(`${SELECTORS.productCard.quickAddSizeButtons}[data-size-value="${params.preferredSize}"]:not([disabled])`)
      .first();
    const preferredAvailable = await preferredBtn.isVisible().catch(() => false);

    if (preferredAvailable) {
      await this.actions.click(preferredBtn, `Size Chip "${params.preferredSize}"`);
    } else {
      if (!params.allowFallbackSize) {
        throw new Error(
          `Requested size "${params.preferredSize}" is unavailable on card #${params.cardIndex + 1} ("${snapshot.title}"). Available: [${availableSizes.join(', ')}]`,
        );
      }
      const fallbackBtn = quickAddPanel
        .locator(`${SELECTORS.productCard.quickAddSizeButtons}:not([disabled])`)
        .first();
      chosenSize = (await fallbackBtn.getAttribute('data-size-value')) ?? availableSizes[0];
      usedFallbackSize = true;
      await this.actions.click(fallbackBtn, `Fallback Size Chip "${chosenSize}"`);
    }

    const addButton = quickAddPanel.locator(SELECTORS.productCard.quickAddButton).first();
    await this.actions.click(addButton, `ADD Button ("${snapshot.title}")`);

    // Wait for either the card's added state or the auto-opened bag drawer
    const cartDrawer = this.page.locator(SELECTORS.cartDrawer.dialog);
    await Promise.race([
      addButton.locator('xpath=self::*[contains(@class, "is-added")]').waitFor({ state: 'attached', timeout: 10_000 }),
      cartDrawer.waitFor({ state: 'visible', timeout: 10_000 }),
    ]).catch(() => undefined);

    return {
      cardIndex: params.cardIndex,
      title: snapshot.title,
      requestedSize: params.preferredSize,
      selectedSize: chosenSize,
      usedFallbackSize,
      availableSizes,
      priceText: snapshot.currentPriceText,
    };
  }

  public async expectAddedIndicatorOnCard(cardIndex: number): Promise<boolean> {
    const addButton = this.cardAt(cardIndex).locator(SELECTORS.productCard.quickAddButton).first();
    const hasAddedClass = await addButton
      .evaluate((el) => el.classList.contains('is-added'))
      .catch(() => false);
    if (hasAddedClass) {
      await this.actions.markVerified(addButton, 'Added Confirmation State');
    }
    return hasAddedClass;
  }
}
