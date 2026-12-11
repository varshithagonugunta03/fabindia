import { expect, Locator, Page } from '@playwright/test';
import { ROUTE_PATTERNS } from '@config/routes.config';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { BasePage } from '@pages/base.page';
import { CartDrawerComponent } from '@components/cart-drawer.component';
import { FilterDrawerComponent } from '@components/filter-drawer.component';
import { HeaderComponent } from '@components/header.component';
import { ProductCardComponent } from '@components/product-card.component';
import { GridDensityValue, SortOptionLabel } from '@app-types/search.types';
import { assertGridColumnsPerRow } from '@utils/assertions/grid-layout.assert';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';

export interface ResultsHeaderSummary {
  queryHeading: string;
  itemCount: number;
}

export class SearchResultsPage extends BasePage {
  public readonly header: HeaderComponent;
  public readonly filterDrawer: FilterDrawerComponent;
  public readonly productCards: ProductCardComponent;
  public readonly cartDrawer: CartDrawerComponent;

  public readonly breadcrumbsNav: Locator;
  public readonly titleHeading: Locator;
  public readonly titleHeaderWrapper: Locator;
  public readonly filterButton: Locator;
  public readonly filterCountBadge: Locator;
  public readonly densitySlider: Locator;
  public readonly densityLabel: Locator;
  public readonly sortToggleButton: Locator;
  public readonly sortOptionList: Locator;
  public readonly productGridList: Locator;

  constructor(page: Page, highlighter: ElementHighlighter) {
    super(page, highlighter);
    this.header = new HeaderComponent(page, highlighter);
    this.filterDrawer = new FilterDrawerComponent(page, highlighter);
    this.productCards = new ProductCardComponent(page, highlighter);
    this.cartDrawer = new CartDrawerComponent(page, highlighter);

    this.breadcrumbsNav = page.locator(SELECTORS.searchResults.breadcrumbsNav).first();
    this.titleHeading = page.locator(SELECTORS.searchResults.titleHeading).first();
    this.titleHeaderWrapper = page.locator(SELECTORS.searchResults.titleHeaderWrapper).first();
    this.filterButton = page.locator(SELECTORS.searchResults.filterButton).first();
    this.filterCountBadge = page.locator(SELECTORS.searchResults.filterCountBadge).first();
    this.densitySlider = page.locator(SELECTORS.searchResults.densitySlider).first();
    this.densityLabel = page.locator(SELECTORS.searchResults.densityLabel).first();
    this.sortToggleButton = page.locator(SELECTORS.searchResults.sortToggleButton).first();
    this.sortOptionList = page.locator(SELECTORS.searchResults.sortOptionList).first();
    this.productGridList = page.locator(SELECTORS.searchResults.productGridList).first();
  }

  public async waitForResultsReady(): Promise<void> {
    await this.expectUrlMatches(ROUTE_PATTERNS.search);
    await expect(this.titleHeading).toBeVisible();
    await expect(this.productCards.allCards.first()).toBeVisible();
  }

  public async verifyBreadcrumbs(): Promise<void> {
    await expect(this.breadcrumbsNav).toBeVisible();
    await expect(this.breadcrumbsNav).toContainText(EXPECTED_MESSAGES.breadcrumbs.home);
    await expect(this.breadcrumbsNav).toContainText(EXPECTED_MESSAGES.breadcrumbs.search);
    await this.actions.markVerified(this.breadcrumbsNav, 'Breadcrumb: Home / Search');
  }

  public async readAndVerifyResultsHeader(expectedQuery: string): Promise<ResultsHeaderSummary> {
    await expect(this.titleHeading).toBeVisible();
    const headingText = (await this.titleHeading.innerText()).trim();
    expect(headingText.toLowerCase()).toBe(expectedQuery.toLowerCase());

    const wrapperText = (await this.titleHeaderWrapper.innerText()).replace(/\s+/g, ' ').trim();
    const match = wrapperText.match(EXPECTED_MESSAGES.resultsHeaderCountPattern);
    expect(match, `Expected "(N items)" in results header, got "${wrapperText}"`).toBeTruthy();

    await this.actions.markVerified(this.titleHeaderWrapper, `Results Header: ${wrapperText}`);
    return {
      queryHeading: headingText,
      itemCount: Number.parseInt(match![1], 10),
    };
  }

  public async verifyToolbarDefaults(
    defaultDensity: GridDensityValue,
    defaultSort: SortOptionLabel,
  ): Promise<void> {
    await expect(this.filterButton).toBeVisible();
    await expect(this.filterButton).toContainText('Filter');
    await this.actions.markVerified(this.filterButton, 'Filter Button');

    await expect(this.densityLabel).toHaveText(`${defaultDensity} / row`);
    await this.actions.markVerified(this.densityLabel, `Density: ${defaultDensity} / row`);

    await expect(this.sortToggleButton).toContainText(defaultSort);
    await this.actions.markVerified(this.sortToggleButton, `Sort by: ${defaultSort}`);
  }

  public async selectSortOption(option: SortOptionLabel): Promise<void> {
    const previousUrl = this.page.url();
    await this.actions.click(this.sortToggleButton, 'Sort By Dropdown');
    await expect(this.sortOptionList).toBeVisible();

    const optionButton = this.sortOptionList
      .locator(SELECTORS.searchResults.sortOptionButton, { hasText: option })
      .first();
    await expect(optionButton).toBeVisible();
    await this.actions.click(optionButton, `Sort Option: ${option}`);

    await expect
      .poll(() => this.page.url() !== previousUrl || this.page.url().includes('sellingPrice'))
      .toBeTruthy();
    await expect(this.sortToggleButton).toContainText(option);
    await expect(this.productCards.allCards.first()).toBeVisible();
    // Allow Wizzy grid re-render to settle
    await this.page.waitForTimeout(800);
    await this.actions.markVerified(this.sortToggleButton, `Sorted: ${option}`);
  }

  public async dragDensitySliderToLeft(targetDensity: GridDensityValue): Promise<void> {
    await this.actions.dragHorizontalSlider(
      this.densitySlider,
      0.5,
      0.02,
      `Density Slider -> ${targetDensity} / row`,
    );

    await expect(this.densityLabel).toHaveText(`${targetDensity} / row`);
    await this.actions.markVerified(this.densityLabel, `Grid Label: ${targetDensity} / row`);
    await assertGridColumnsPerRow(this.productGridList, this.productCards.allCards, targetDensity);
  }

  public async openFilterDrawer(): Promise<void> {
    await this.actions.click(this.filterButton, 'Filter Button');
    await this.filterDrawer.expectOpen();
  }

  public activeChipLocator(colorName: string): Locator {
    return this.page
      .locator(`${SELECTORS.searchResults.activeChipItem}[data-term="${colorName}"]`)
      .first();
  }

  public async verifyActiveFilterChipAndCount(colorName: string, expectedFilterCount: number): Promise<void> {
    await expect(this.filterButton).toContainText(`Filter`);
    await expect(this.filterCountBadge).toHaveText(`(${expectedFilterCount})`);
    await this.actions.markVerified(this.filterButton, `Filter (${expectedFilterCount})`);

    const chip = this.activeChipLocator(colorName);
    await expect(chip).toBeVisible();
    await expect(chip).toContainText(colorName);
    await this.actions.markVerified(chip, `Active Chip: ${colorName} ×`);
  }

  public async verifyFilterRemoved(colorName: string): Promise<void> {
    await expect(this.filterCountBadge).toHaveText('');
    await expect(this.activeChipLocator(colorName)).toBeHidden();
    await this.actions.markVerified(this.filterButton, 'Filter Reset (No Blue Filter)');
  }

  public async verifyFirstNFilteredCardsShowColor(count: number, colorName: string): Promise<void> {
    const cards = await this.productCards.readFirstNCards(count, true);
    const needle = colorName.toLowerCase();

    for (const card of cards) {
      const selectedMatches = card.selectedColor?.toLowerCase().includes(needle) ?? false;
      const swatchMatches = card.availableColors.some((c) => c.toLowerCase().includes(needle));
      const titleMatches = card.title.toLowerCase().includes(needle);
      expect(
        selectedMatches || swatchMatches || titleMatches,
        `Card #${card.index + 1} ("${card.title}") should indicate colour "${colorName}" ` +
          `(selected=${card.selectedColor}, swatches=[${card.availableColors.join(', ')}])`,
      ).toBeTruthy();
    }
  }

  public async verifySortAndColorPersistAfterForwardAndReload(params: {
    sortOption: SortOptionLabel;
    colorName: string;
    expectedCountFromStep15: number;
    queryText: string;
  }): Promise<void> {
    await this.waitForResultsReady();
    await expect(this.sortToggleButton).toContainText(params.sortOption);
    await this.actions.markVerified(this.sortToggleButton, `Persisted Sort: ${params.sortOption}`);

    await this.verifyActiveFilterChipAndCount(params.colorName, 1);
    const headerAfterReload = await this.readAndVerifyResultsHeader(params.queryText);
    expect(
      headerAfterReload.itemCount,
      `Header count M after Forward + F5 (${headerAfterReload.itemCount}) should equal Step 15 (${params.expectedCountFromStep15})`,
    ).toBe(params.expectedCountFromStep15);
  }
}
