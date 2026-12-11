import { expect, Locator, Page } from '@playwright/test';
import { ROUTE_PATTERNS } from '@config/routes.config';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import {
  PdpProductSummary,
  PinCheckOutcome,
  SizeOptionSnapshot,
} from '@app-types/pdp.types';
import { BasePage } from '@pages/base.page';
import { CartDrawerComponent } from '@components/cart-drawer.component';
import { HeaderComponent } from '@components/header.component';
import { SizeGuideDrawerComponent } from '@components/size-guide-drawer.component';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { parseRupeeAmount } from '@utils/parsers/price.parser';

export class ProductDetailPage extends BasePage {
  public readonly header: HeaderComponent;
  public readonly sizeGuideDrawer: SizeGuideDrawerComponent;
  public readonly cartDrawer: CartDrawerComponent;

  public readonly breadcrumbsNav: Locator;
  public readonly titleHeading: Locator;
  public readonly priceContainer: Locator;
  public readonly taxNoteText: Locator;
  public readonly sizeFieldset: Locator;
  public readonly sizeGuideLink: Locator;
  public readonly quantityMinusButton: Locator;
  public readonly quantityPlusButton: Locator;
  public readonly quantityInput: Locator;
  public readonly addToBagButton: Locator;
  public readonly sizeErrorPrompt: Locator;
  public readonly pincodeChangeButton: Locator;
  public readonly pincodeInput: Locator;
  public readonly pincodeApplyButton: Locator;
  public readonly pincodeResult: Locator;
  public readonly productDetailsHeading: Locator;
  public readonly specificationsContainer: Locator;
  public readonly seeMoreButton: Locator;
  public readonly descriptionColumn: Locator;

  constructor(page: Page, highlighter: ElementHighlighter) {
    super(page, highlighter);
    this.header = new HeaderComponent(page, highlighter);
    this.sizeGuideDrawer = new SizeGuideDrawerComponent(page, highlighter);
    this.cartDrawer = new CartDrawerComponent(page, highlighter);

    this.breadcrumbsNav = page.locator(SELECTORS.pdp.breadcrumbsNav).first();
    this.titleHeading = page.locator(SELECTORS.pdp.titleHeading).first();
    this.priceContainer = page.locator(SELECTORS.pdp.priceContainer).first();
    this.taxNoteText = page.locator(SELECTORS.pdp.taxNoteText).first();
    this.sizeFieldset = page.locator(SELECTORS.pdp.sizeFieldset).first();
    this.sizeGuideLink = page.locator(SELECTORS.pdp.sizeGuideLink).first();
    this.quantityMinusButton = page.locator(SELECTORS.pdp.quantityMinusButton).first();
    this.quantityPlusButton = page.locator(SELECTORS.pdp.quantityPlusButton).first();
    this.quantityInput = page.locator(SELECTORS.pdp.quantityInput).first();
    this.addToBagButton = page.locator(SELECTORS.pdp.addToBagButton).first();
    this.sizeErrorPrompt = page.locator(SELECTORS.pdp.sizeErrorPrompt).first();
    this.pincodeChangeButton = page.locator(SELECTORS.pdp.pincodeChangeButton).first();
    this.pincodeInput = page.locator(SELECTORS.pdp.pincodeInput).first();
    this.pincodeApplyButton = page.locator(SELECTORS.pdp.pincodeApplyButton).first();
    this.pincodeResult = page.locator(SELECTORS.pdp.pincodeResult).first();
    this.productDetailsHeading = page.locator(SELECTORS.pdp.productDetailsHeading).first();
    this.specificationsContainer = page.locator(SELECTORS.pdp.specificationsContainer).first();
    this.seeMoreButton = page.locator(SELECTORS.pdp.seeMoreButton).first();
    this.descriptionColumn = page.locator(SELECTORS.pdp.descriptionColumn).first();
  }

  public async openAndVerifyTitleAndPrice(
    productUrl: string,
    expectedTitle: string,
  ): Promise<{ title: string; priceText: string; priceValue: number }> {
    await this.navigateTo(productUrl);
    await this.expectUrlMatches(ROUTE_PATTERNS.product);
    await this.header.verifyEmptyBagPrecondition();

    await expect(this.titleHeading).toBeVisible();
    await expect(this.titleHeading).toHaveText(expectedTitle);
    await this.actions.markVerified(this.titleHeading, 'PDP Product Title');

    const infoContainer = this.page.locator('main [id^="ProductInformation-"]').first();
    const priceEl = infoContainer.getByText(/^₹\s*[\d,]+$/).locator('visible=true').first();
    await expect(priceEl).toBeVisible();
    const priceText = (await priceEl.innerText()).trim();
    const priceValue = parseRupeeAmount(priceText);
    await this.actions.markVerified(priceEl, `Price: ${priceText}`);

    return {
      title: (await this.titleHeading.innerText()).trim(),
      priceText,
      priceValue,
    };
  }

  public async openAndVerifyBreadcrumb(
    productUrl: string,
    expectedBreadcrumbProduct: string,
  ): Promise<void> {
    await this.navigateTo(productUrl);
    await this.expectUrlMatches(ROUTE_PATTERNS.product);
    await this.header.verifyEmptyBagPrecondition();

    await expect(this.breadcrumbsNav).toBeVisible();
    await expect(this.breadcrumbsNav).toContainText(EXPECTED_MESSAGES.breadcrumbs.home);
    await expect(this.breadcrumbsNav).toContainText(EXPECTED_MESSAGES.pdp.breadcrumbAllProducts);
    await expect(this.breadcrumbsNav).toContainText(expectedBreadcrumbProduct);
    await this.actions.markVerified(
      this.breadcrumbsNav,
      `Breadcrumb: Home / All Products / ${expectedBreadcrumbProduct}`,
    );
  }

  public async verifyProductInfoBlock(
    expectedCraft: string,
    expectedTitle: string,
    expectedTaxNote: string,
  ): Promise<PdpProductSummary> {
    const infoContainer = this.page.locator('main [id^="ProductInformation-"]').first();
    await expect(infoContainer).toBeVisible();

    const craftEl = infoContainer
      .locator('p, span')
      .getByText(new RegExp(`^${expectedCraft}$`, 'i'))
      .locator('visible=true')
      .first();
    await expect(craftEl).toBeVisible();
    await this.actions.markVerified(craftEl, `Craft Label: ${expectedCraft}`);

    await expect(this.titleHeading).toBeVisible();
    await expect(this.titleHeading).toHaveText(expectedTitle);
    await this.actions.markVerified(this.titleHeading, 'Product Title');

    const priceEl = infoContainer
      .getByText(/^₹\s*[\d,]+$/)
      .locator('visible=true')
      .first();
    await expect(priceEl).toBeVisible();
    const priceText = (await priceEl.innerText()).trim();
    const priceValue = parseRupeeAmount(priceText);
    await this.actions.markVerified(priceEl, `Price: ${priceText}`);

    await expect(this.taxNoteText).toBeVisible();
    await expect(this.taxNoteText).toContainText(expectedTaxNote);
    await this.actions.markVerified(this.taxNoteText, expectedTaxNote);

    return {
      craftLabel: (await craftEl.innerText()).trim(),
      title: (await this.titleHeading.innerText()).trim(),
      priceText,
      priceValue,
      taxNoteText: (await this.taxNoteText.innerText()).trim(),
    };
  }

  public async verifyColorAndSizeSections(
    expectedSizes: string[],
  ): Promise<{ sizes: SizeOptionSnapshot[]; outOfStockSizes: string[] }> {
    const colorSection = this.page.locator(SELECTORS.pdp.colorSection).first();
    await expect(colorSection).toBeVisible();
    await expect(colorSection).toContainText(/Color/i);
    const swatch = colorSection.locator('[title], .fi-cfc__dot, span, img, a').first();
    await expect(swatch).toBeVisible();
    await this.actions.markVerified(colorSection, 'COLOR Swatch Section');

    await expect(this.sizeFieldset).toBeVisible();
    await expect(this.sizeGuideLink).toBeVisible();
    await this.actions.markVerified(this.sizeGuideLink, 'Size Guide Link');

    const sizeLabels = this.sizeFieldset.locator(SELECTORS.pdp.sizeLabel);
    const renderedSizes: SizeOptionSnapshot[] = [];

    const count = await sizeLabels.count();
    for (let i = 0; i < count; i += 1) {
      const label = sizeLabels.nth(i);
      const radio = label.locator(SELECTORS.pdp.sizeRadio).first();
      const size = ((await radio.getAttribute('value')) ?? (await label.innerText())).trim();
      const inStock = (await radio.getAttribute('data-option-available')) !== 'false' && !(await radio.isDisabled());
      const hasStrikethrough = await label
        .locator(SELECTORS.pdp.sizeStrikethroughSvg)
        .first()
        .isVisible()
        .catch(() => false);
      const isSelected = await radio.isChecked();

      if (!inStock) {
        expect(
          hasStrikethrough,
          `Out-of-stock size "${size}" should show strikethrough indicator`,
        ).toBeTruthy();
      }
      renderedSizes.push({ size, inStock, hasStrikethrough, isSelected });
    }

    for (const expectedSize of expectedSizes) {
      expect(
        renderedSizes.map((s) => s.size),
        `Expected size "${expectedSize}" in SIZE options`,
      ).toContain(expectedSize);
    }

    await this.actions.markVerified(this.sizeFieldset, 'SIZE Options & Stock State');
    return {
      sizes: renderedSizes,
      outOfStockSizes: renderedSizes.filter((s) => !s.inStock).map((s) => s.size),
    };
  }

  public async openSizeGuide(): Promise<void> {
    await this.actions.click(this.sizeGuideLink, 'Size Guide Link');
  }

  public async verifyMinusDisabledAtStartingQty(expectedStartQty: number): Promise<void> {
    await expect(this.quantityInput).toHaveValue(String(expectedStartQty));
    await expect(this.quantityMinusButton).toBeDisabled();
    await this.actions.markVerified(this.quantityMinusButton, 'Quantity Minus Disabled at 1');
    await expect(this.quantityInput).toHaveValue(String(expectedStartQty));
  }

  public async incrementQuantity(clicks: number, expectedQty: number): Promise<void> {
    for (let i = 0; i < clicks; i += 1) {
      await this.actions.click(this.quantityPlusButton, `Quantity + (${i + 1}/${clicks})`);
    }
    await expect(this.quantityInput).toHaveValue(String(expectedQty));
    await this.actions.markVerified(this.quantityInput, `Quantity = ${expectedQty}`);
  }

  public async decrementQuantity(clicks: number, expectedQty: number): Promise<void> {
    for (let i = 0; i < clicks; i += 1) {
      await this.actions.click(this.quantityMinusButton, `Quantity - (${i + 1}/${clicks})`);
    }
    await expect(this.quantityInput).toHaveValue(String(expectedQty));
    await this.actions.markVerified(this.quantityInput, `Quantity = ${expectedQty}`);
  }

  public async openOrActivatePinCodeField(): Promise<void> {
    const hasSavedPinTrigger = await this.pincodeChangeButton.isVisible().catch(() => false);
    if (hasSavedPinTrigger) {
      await this.actions.click(this.pincodeChangeButton, 'Deliver To PIN Code Trigger');
    } else {
      await this.actions.click(this.pincodeInput, 'PIN Code Input Field');
    }

    await expect(this.pincodeInput).toBeVisible();
    await expect(this.pincodeInput).toHaveAttribute('placeholder', /Enter your PIN code/i);
    await expect(this.pincodeApplyButton).toBeVisible();
    await this.actions.markVerified(this.pincodeApplyButton, 'PIN Code APPLY Button');
  }

  public async submitInvalidPinAndVerifyError(
    invalidPin: string,
    expectedErrorMsg: string,
  ): Promise<void> {
    await this.actions.type(this.pincodeInput, invalidPin, 'PIN Code Input');
    await this.actions.click(this.pincodeApplyButton, 'PIN Code APPLY Button');

    await expect(this.pincodeResult).toBeVisible();
    await expect(this.pincodeResult).toHaveText(expectedErrorMsg);
    await expect(this.pincodeResult).toHaveClass(/is-error/);

    const isRedColor = await this.pincodeResult.evaluate((el) => {
      const rgb = getComputedStyle(el).color.match(/\d+/g)?.map(Number) ?? [];
      return rgb.length >= 3 && rgb[0] > 140 && rgb[1] < 100 && rgb[2] < 100;
    });
    expect(isRedColor, 'Invalid PIN message should display in red').toBeTruthy();
    await this.actions.markVerified(this.pincodeResult, `Error: ${expectedErrorMsg}`);
  }

  public async clearAndApplyValidPin(validPin: string): Promise<PinCheckOutcome> {
    await this.actions.type(this.pincodeInput, validPin, 'PIN Code Input');
    await this.actions.click(this.pincodeApplyButton, 'PIN Code APPLY Button');

    // Checking... may flash briefly before the API resolves to Deliver to <pin>
    await this.pincodeResult
      .filter({ hasText: EXPECTED_MESSAGES.pdp.checkingPattern })
      .waitFor({ state: 'visible', timeout: 1500 })
      .catch(() => undefined);

    try {
      await expect(this.pincodeResult).toContainText(`Deliver to ${validPin}`, { timeout: 12_000 });
    } catch {
      // External pincode API occasionally stalls on initial attempt; retry Apply once if still checking.
      if (await this.pincodeApplyButton.isVisible().catch(() => false)) {
        await this.actions.click(this.pincodeApplyButton, 'Retry PIN Code APPLY Button');
      }
      await expect(this.pincodeResult).toContainText(`Deliver to ${validPin}`, { timeout: 25_000 });
    }
    await expect(this.pincodeResult).toContainText(EXPECTED_MESSAGES.pdp.codAvailablePattern);

    const fullText = (await this.pincodeResult.innerText()).replace(/\s+/g, ' ').trim();
    const deliveryMatch = fullText.match(EXPECTED_MESSAGES.pdp.deliverToPattern);
    expect(deliveryMatch, `Expected delivery date text in "${fullText}"`).toBeTruthy();

    await this.actions.markVerified(this.pincodeResult, `Delivery Date: ${deliveryMatch![2]}`);
    return {
      pincode: validPin,
      deliveryText: fullText,
      deliveryDate: deliveryMatch![2].replace(/Cash on Delivery.*$/i, '').trim(),
      codText: 'Cash on Delivery is available',
    };
  }

  public async scrollAndVerifySpecifications(
    expectedSpecKeys: string[],
  ): Promise<{ specificationKeys: string[]; hasSeeMoreButton: boolean }> {
    await this.productDetailsHeading.scrollIntoViewIfNeeded();
    await expect(this.productDetailsHeading).toBeVisible();
    await this.actions.markVerified(this.productDetailsHeading, 'Product Details Section');

    await expect(this.specificationsContainer).toBeVisible();
    const renderedKeys = await this.specificationsContainer
      .locator(SELECTORS.pdp.specificationRowKey)
      .evaluateAll((els) => els.map((e) => (e.textContent ?? '').trim()));

    for (const key of expectedSpecKeys) {
      expect(renderedKeys, `Expected "${key}" inside SPECIFICATIONS`).toContain(key);
    }

    const hasSeeMoreButton = await this.seeMoreButton.isVisible();
    expect(hasSeeMoreButton, 'Expected "See More" button/link under SPECIFICATIONS').toBeTruthy();
    await this.actions.markVerified(this.specificationsContainer, 'SPECIFICATIONS + See More');

    return {
      specificationKeys: renderedKeys,
      hasSeeMoreButton,
    };
  }

  public async verifyDescriptionAndCraftDetailsColumn(): Promise<{
    descriptionText: string;
    craftDetailsText: string;
  }> {
    await expect(this.descriptionColumn).toBeVisible();
    const specsBox = await this.specificationsContainer.boundingBox();
    const descBox = await this.descriptionColumn.boundingBox();
    expect(specsBox && descBox).toBeTruthy();
    if (specsBox && descBox) {
      expect(
        descBox.x,
        'DESCRIPTION column should appear to the right of SPECIFICATIONS',
      ).toBeGreaterThan(specsBox.x);
    }

    const descriptionHeading = this.descriptionColumn
      .locator('p', { hasText: /^\s*Description\s*$/i })
      .first();
    const craftDetailsHeading = this.descriptionColumn.getByRole('heading', { name: /Craft Details/i }).first();
    await expect(descriptionHeading).toBeVisible();
    await expect(craftDetailsHeading).toBeVisible();

    const descriptionParagraph = descriptionHeading
      .locator('xpath=following-sibling::div[1]')
      .locator('p')
      .first();
    const craftDetailsParagraph = craftDetailsHeading
      .locator('xpath=following-sibling::p')
      .first();
    await expect(descriptionParagraph).toBeVisible();
    await expect(craftDetailsParagraph).toBeVisible();

    const descBoxP = await descriptionParagraph.boundingBox();
    const craftHeadingBox = await craftDetailsHeading.boundingBox();
    if (descBoxP && craftHeadingBox) {
      expect(
        craftHeadingBox.y,
        'CRAFT DETAILS should appear below DESCRIPTION',
      ).toBeGreaterThan(descBoxP.y);
    }

    const descriptionText = (await descriptionParagraph.innerText()).trim();
    const craftDetailsText = (await craftDetailsParagraph.innerText()).trim();
    expect(descriptionText.length).toBeGreaterThan(20);
    expect(craftDetailsText.length).toBeGreaterThan(20);

    await this.actions.markVerified(descriptionParagraph, 'DESCRIPTION Paragraph');
    await this.actions.markVerified(craftDetailsParagraph, 'CRAFT DETAILS Paragraph');

    return {
      descriptionText,
      craftDetailsText,
    };
  }

  public async scrollBackUpAndClickAddToBagExpectSizePrompt(): Promise<void> {
    await this.actions.click(this.addToBagButton, 'ADD TO BAG (No Size Selected)');
    await expect(this.sizeErrorPrompt).toBeVisible();
    await expect(this.sizeErrorPrompt).toContainText(EXPECTED_MESSAGES.pdp.selectSizePrompt);
    await this.actions.markVerified(this.sizeErrorPrompt, 'Prompt: Please select a size');
  }

  public async selectSizeAndVerifySelected(size: string): Promise<void> {
    const radio = this.sizeFieldset.locator(`input[type="radio"][value="${size}"]`).first();
    const label = radio.locator('..');
    await expect(label).toBeVisible();
    await this.actions.click(label, `Size Option "${size}"`);

    await expect(radio).toBeChecked();
    await expect(radio).toHaveAttribute('data-current-checked', 'true');
    await this.actions.markVerified(label, `Size "${size}" Selected`);
  }

  public async clickAddToBagAndVerifyAdded(expectedQty: number): Promise<void> {
    await this.actions.click(this.addToBagButton, `ADD TO BAG (Qty ${expectedQty})`);

    await expect(this.cartDrawer.dialog).toBeVisible();
    const drawerConfirmed = await this.cartDrawer.verifyAddedConfirmationIfOpen();
    expect(drawerConfirmed, 'Expected "My Shopping Bag" drawer confirmation after Add to bag').toBeTruthy();

    await this.header.verifyBagCount(expectedQty);
  }
}
