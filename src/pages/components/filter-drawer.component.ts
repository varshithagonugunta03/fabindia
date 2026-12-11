import { expect, Locator, Page } from '@playwright/test';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export class FilterDrawerComponent {
  private readonly actions: HighlightedActions;
  public readonly drawer: Locator;
  public readonly title: Locator;
  public readonly applyButton: Locator;
  public readonly closeButton: Locator;

  constructor(
    private readonly page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
    this.drawer = page.locator(SELECTORS.filterDrawer.dialog);
    this.title = this.drawer.locator(SELECTORS.filterDrawer.title);
    this.applyButton = this.drawer.locator(SELECTORS.filterDrawer.applyButton);
    this.closeButton = this.drawer.locator(SELECTORS.filterDrawer.closeButton);
  }

  public async expectOpen(): Promise<void> {
    await expect(this.drawer).toBeVisible();
    await expect(this.title).toContainText(EXPECTED_MESSAGES.filterDrawerHeading);
    await this.actions.markVerified(this.title, 'FILTER BY Panel');
  }

  public async expandFacetGroup(groupName: string): Promise<Locator> {
    const groupBlock = this.drawer
      .locator('.wzfi-group')
      .filter({ has: this.page.locator(SELECTORS.filterDrawer.groupLabel, { hasText: new RegExp(`^${groupName}$`, 'i') }) })
      .first();

    await expect(groupBlock).toBeVisible();
    const summary = groupBlock.locator(SELECTORS.filterDrawer.groupSummary).first();

    const isCollapsed = await groupBlock.evaluate((el) => el.classList.contains('collapsed'));
    if (isCollapsed) {
      await this.actions.click(summary, `Filter Group: ${groupName}`);
    } else {
      await this.actions.markVerified(summary, `Filter Group Expanded: ${groupName}`);
    }

    await expect
      .poll(async () => groupBlock.evaluate((el) => !el.classList.contains('collapsed')))
      .toBeTruthy();

    const options = groupBlock.locator(SELECTORS.filterDrawer.optionItem);
    const optionCount = await options.count();
    expect(optionCount, `Expected colour options inside ${groupName} filter group`).toBeGreaterThan(0);

    const firstOptionCountText = (
      await options.first().locator(SELECTORS.filterDrawer.optionCount).innerText()
    ).trim();
    expect(firstOptionCountText).toMatch(EXPECTED_MESSAGES.filterOptionCountPattern);
    await this.actions.markVerified(options.first(), `${groupName} Options with Counts`);

    return groupBlock;
  }

  public async selectOptionAndApply(groupBlock: Locator, optionValue: string): Promise<number> {
    const optionRow = groupBlock
      .locator(`${SELECTORS.filterDrawer.optionItem}[data-term="${optionValue}"]`)
      .first();

    await expect(optionRow).toBeVisible();
    const countText = (await optionRow.locator(SELECTORS.filterDrawer.optionCount).innerText()).trim();
    const countMatch = countText.match(EXPECTED_MESSAGES.filterOptionCountPattern);
    expect(countMatch, `Expected numeric count next to "${optionValue}", got "${countText}"`).toBeTruthy();
    const expectedCount = Number.parseInt(countMatch![1], 10);

    await this.actions.click(optionRow, `Filter Option: ${optionValue} ${countText}`);

    // Dismiss Shopify privacy banner if it overlaps the sticky APPLY button at bottom of viewport
    const cookieAccept = this.page.locator(SELECTORS.cookieBanner.acceptButton);
    if (await cookieAccept.isVisible().catch(() => false)) {
      await this.actions.click(cookieAccept, 'Cookie Banner Accept');
    }

    await this.actions.click(this.applyButton, 'Filter Drawer APPLY Button');
    await expect(this.drawer).toBeHidden();

    return expectedCount;
  }
}
