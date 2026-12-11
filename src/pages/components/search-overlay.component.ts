import { expect, Locator, Page } from '@playwright/test';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export interface CarouselScrollOutcome {
  itemCount: number;
  wasScrollable: boolean;
  scrollLeftBefore: number;
  scrollLeftAfter: number;
  visibleTitlesBefore: string[];
  visibleTitlesAfter: string[];
}

export class SearchOverlayComponent {
  private readonly actions: HighlightedActions;
  public readonly dialog: Locator;
  public readonly searchInput: Locator;
  public readonly closeButton: Locator;
  public readonly topProductsTitle: Locator;
  public readonly topProductsList: Locator;
  public readonly viewAllButton: Locator;

  constructor(
    private readonly page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
    this.dialog = page.getByRole('dialog', { name: 'Search' });
    this.searchInput = this.dialog.locator(SELECTORS.searchOverlay.input).first();
    this.closeButton = this.dialog.locator(SELECTORS.searchOverlay.closeButton).first();
    this.topProductsTitle = this.dialog.locator(SELECTORS.searchOverlay.topProductsTitle).first();
    this.topProductsList = this.dialog.locator(SELECTORS.searchOverlay.topProductsList).first();
    this.viewAllButton = this.dialog.locator(SELECTORS.searchOverlay.viewAllButton).first();
  }

  public async expectOpenWithFocusedInputAndCloseButton(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await expect(this.searchInput).toBeVisible();
    await expect(this.searchInput).toBeFocused();
    await this.actions.markVerified(this.searchInput, 'Focused Search Input');

    await expect(this.closeButton).toBeVisible();
    const inputBox = await this.searchInput.boundingBox();
    const closeBox = await this.closeButton.boundingBox();
    expect(inputBox && closeBox, 'Search input and × button should have bounding boxes').toBeTruthy();
    if (inputBox && closeBox) {
      expect(closeBox.x, '× close button should appear at the right end of search input').toBeGreaterThan(
        inputBox.x,
      );
    }
    await this.actions.markVerified(this.closeButton, 'Search Close (×) Button');
  }

  public async typePartialKeyword(keyword: string): Promise<void> {
    await this.actions.type(this.searchInput, keyword, 'Search Overlay Input');
  }

  public async verifySuggestionSections(): Promise<number> {
    const categoriesLabel = this.dialog.getByText(EXPECTED_MESSAGES.searchOverlaySections.categories, {
      exact: false,
    });
    const trendingLabel = this.dialog.getByText(EXPECTED_MESSAGES.searchOverlaySections.trendingSearches, {
      exact: false,
    });

    await expect(categoriesLabel.first()).toBeVisible();
    await this.actions.markVerified(categoriesLabel.first(), 'CATEGORIES Section');

    await expect(trendingLabel.first()).toBeVisible();
    await this.actions.markVerified(trendingLabel.first(), 'TRENDING SEARCHES Section');

    await expect(this.topProductsTitle).toBeVisible();
    await this.actions.markVerified(this.topProductsTitle, 'TOP PRODUCTS Section');

    await expect(this.viewAllButton).toBeVisible();
    const viewAllText = (await this.viewAllButton.innerText()).trim();
    const match = viewAllText.match(EXPECTED_MESSAGES.searchOverlaySections.viewAllPattern);
    expect(match, `Expected "View all (N) products" control, got "${viewAllText}"`).toBeTruthy();
    await this.actions.markVerified(this.viewAllButton, `Link: ${viewAllText}`);

    return Number.parseInt(match![1], 10);
  }

  public async scrollTopProductsCarouselRight(): Promise<CarouselScrollOutcome> {
    await expect(this.topProductsList).toBeVisible();
    await this.actions.hover(this.topProductsList, 'TOP PRODUCTS Carousel');

    const before = await this.topProductsList.evaluate((ul) => {
      const containerRect = ul.getBoundingClientRect();
      const visibleTitles = [...ul.querySelectorAll('li')]
        .filter((li) => {
          const r = li.getBoundingClientRect();
          return r.right > containerRect.left && r.left < containerRect.right;
        })
        .map((li) => li.getAttribute('title') ?? '');
      return {
        itemCount: ul.querySelectorAll('li').length,
        wasScrollable: ul.scrollWidth > ul.clientWidth,
        scrollLeft: ul.scrollLeft,
        visibleTitles,
      };
    });

    const arrowBtn = this.dialog
      .locator('.wzac-products__scroller button[aria-label*="next" i], .wzac-products__scroller button[aria-label*="right" i]')
      .first();
    const hasArrow = await arrowBtn.isVisible().catch(() => false);

    if (hasArrow) {
      await this.actions.click(arrowBtn, 'TOP PRODUCTS Next Arrow');
    } else {
      const box = await this.topProductsList.boundingBox();
      if (box) {
        const y = box.y + box.height / 2;
        await this.page.mouse.move(box.x + box.width * 0.75, y);
        await this.page.mouse.down();
        await this.page.mouse.move(box.x + box.width * 0.25, y, { steps: 10 });
        await this.page.mouse.up();
        await this.topProductsList.evaluate((ul) => {
          ul.scrollBy({ left: 260, behavior: 'smooth' });
        });
        await this.page.waitForTimeout(350);
      }
    }

    const after = await this.topProductsList.evaluate((ul) => {
      const containerRect = ul.getBoundingClientRect();
      const visibleTitles = [...ul.querySelectorAll('li')]
        .filter((li) => {
          const r = li.getBoundingClientRect();
          return r.right > containerRect.left && r.left < containerRect.right;
        })
        .map((li) => li.getAttribute('title') ?? '');
      return {
        scrollLeft: ul.scrollLeft,
        visibleTitles,
      };
    });

    if (before.wasScrollable) {
      expect(
        after.scrollLeft,
        'Expected TOP PRODUCTS carousel scrollLeft to advance when scrollable',
      ).toBeGreaterThan(before.scrollLeft);
    } else {
      expect(before.itemCount, 'Expected TOP PRODUCTS carousel to display product tiles').toBeGreaterThan(0);
    }

    return {
      itemCount: before.itemCount,
      wasScrollable: before.wasScrollable,
      scrollLeftBefore: before.scrollLeft,
      scrollLeftAfter: after.scrollLeft,
      visibleTitlesBefore: before.visibleTitles,
      visibleTitlesAfter: after.visibleTitles,
    };
  }

  public async clickCloseButton(): Promise<void> {
    await this.actions.click(this.closeButton, 'Search Overlay Close (×) Button');
    await expect(this.dialog).toBeHidden();
  }

  public async typeKeywordAndSubmit(keyword: string): Promise<void> {
    await this.actions.type(this.searchInput, keyword, 'Search Overlay Input');
    await this.actions.pressKey(this.searchInput, 'Enter', 'Search Overlay Input');
  }
}
