import { expect, Locator, Page } from '@playwright/test';
import { EXPECTED_MESSAGES } from '@constants/messages.constants';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export class CartDrawerComponent {
  private readonly actions: HighlightedActions;
  public readonly dialog: Locator;
  public readonly title: Locator;
  public readonly closeButton: Locator;

  constructor(
    page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
    this.dialog = page.locator(SELECTORS.cartDrawer.dialog);
    this.title = page.locator(SELECTORS.cartDrawer.title);
    this.closeButton = page.locator(SELECTORS.cartDrawer.closeButton);
  }

  public async verifyAddedConfirmationIfOpen(): Promise<boolean> {
    const isOpen = await this.dialog.isVisible().catch(() => false);
    if (!isOpen) return false;

    await expect(this.title).toHaveText(EXPECTED_MESSAGES.bagHeadingPattern);
    await this.actions.markVerified(this.title, 'Added to Bag Drawer');
    return true;
  }

  public async closeIfOpen(): Promise<void> {
    const isOpen = await this.dialog.isVisible().catch(() => false);
    if (isOpen) {
      await this.actions.click(this.closeButton, 'Close Bag Drawer');
      await expect(this.dialog).toBeHidden();
    }
  }
}
