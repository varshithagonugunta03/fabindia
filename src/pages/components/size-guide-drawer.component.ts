import { expect, Locator, Page } from '@playwright/test';
import { SELECTORS } from '@constants/selectors.constants';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';
import { HighlightedActions } from '@utils/highlight/highlighted-actions';

export class SizeGuideDrawerComponent {
  private readonly actions: HighlightedActions;
  public readonly overlay: Locator;
  public readonly dialog: Locator;
  public readonly closeButton: Locator;
  public readonly sizeChartTab: Locator;
  public readonly howToMeasureTab: Locator;
  public readonly chartPanel: Locator;
  public readonly measurePanel: Locator;
  public readonly unitSwitch: Locator;
  public readonly tableHeaders: Locator;
  public readonly tableValueCells: Locator;
  public readonly inchesNote: Locator;
  public readonly measureFigureImg: Locator;
  public readonly measureStepsContainer: Locator;
  public readonly measureStepRows: Locator;
  public readonly fitTipBox: Locator;
  public readonly footerAddToBagButton: Locator;

  constructor(
    page: Page,
    highlighter: ElementHighlighter,
  ) {
    this.actions = new HighlightedActions(page, highlighter);
    this.overlay = page.locator(SELECTORS.sizeGuideDrawer.overlay);
    this.dialog = page.locator(SELECTORS.sizeGuideDrawer.dialog);
    this.closeButton = page.locator(SELECTORS.sizeGuideDrawer.closeButton);
    this.sizeChartTab = page.locator(SELECTORS.sizeGuideDrawer.sizeChartTab);
    this.howToMeasureTab = page.locator(SELECTORS.sizeGuideDrawer.howToMeasureTab);
    this.chartPanel = page.locator(SELECTORS.sizeGuideDrawer.chartPanel);
    this.measurePanel = page.locator(SELECTORS.sizeGuideDrawer.measurePanel);
    this.unitSwitch = page.locator(SELECTORS.sizeGuideDrawer.unitSwitch);
    this.tableHeaders = page.locator(SELECTORS.sizeGuideDrawer.tableHeaders);
    this.tableValueCells = page.locator(SELECTORS.sizeGuideDrawer.tableValueCells);
    this.inchesNote = page.locator(SELECTORS.sizeGuideDrawer.inchesNote);
    this.measureFigureImg = page.locator(SELECTORS.sizeGuideDrawer.measureFigureImg);
    this.measureStepsContainer = page.locator(SELECTORS.sizeGuideDrawer.measureStepsContainer);
    this.measureStepRows = page.locator(SELECTORS.sizeGuideDrawer.measureStepRows);
    this.fitTipBox = page.locator(SELECTORS.sizeGuideDrawer.fitTipBox);
    this.footerAddToBagButton = page.locator(SELECTORS.sizeGuideDrawer.footerAddToBagButton);
  }

  public async expectOpenWithSizeChart(
    expectedColumns: string[],
    expectedInchesNote: string,
  ): Promise<string[]> {
    await expect(this.dialog).toBeVisible();
    await expect(this.sizeChartTab).toBeVisible();
    await expect(this.howToMeasureTab).toBeVisible();
    await this.actions.markVerified(this.sizeChartTab, 'SIZE CHART Tab');
    await this.actions.markVerified(this.howToMeasureTab, 'HOW TO MEASURE Tab');

    const actualHeaders = await this.tableHeaders.evaluateAll((ths) =>
      ths.map((th) => (th.textContent ?? '').trim()),
    );
    expect(actualHeaders).toEqual(expectedColumns);
    await this.actions.markVerified(this.tableHeaders.first().locator('..'), 'Size Chart Columns');

    await expect(this.inchesNote).toBeVisible();
    await expect(this.inchesNote).toHaveText(expectedInchesNote);
    await this.actions.markVerified(this.inchesNote, expectedInchesNote);

    return this.tableValueCells.evaluateAll((cells) =>
      cells.map((td) => (td.textContent ?? '').trim()),
    );
  }

  public async toggleUnitToCm(initialInchValues: string[]): Promise<void> {
    await this.actions.click(this.unitSwitch, 'CM / INCHES Toggle');
    await expect(this.unitSwitch).toHaveAttribute('aria-checked', 'false');
    await expect(this.inchesNote).toContainText(/centimeters|centimetres/i);

    const cmValues = await this.tableValueCells.evaluateAll((cells) =>
      cells.map((td) => (td.textContent ?? '').trim()),
    );
    expect(cmValues.length).toBe(initialInchValues.length);
    const hasConvertedValues = cmValues.some(
      (val, idx) => Number.parseFloat(val) > Number.parseFloat(initialInchValues[idx]),
    );
    expect(hasConvertedValues, 'Expected measurement values to convert from inches to CM').toBeTruthy();
    await this.actions.markVerified(this.chartPanel.locator('table'), 'Table Converted to CM');
  }

  public async openAndVerifyHowToMeasure(
    expectedPoints: Array<{ number: string; heading: string; description: string }>,
    expectedFitTip: string,
  ): Promise<void> {
    await this.actions.click(this.howToMeasureTab, 'HOW TO MEASURE Tab');
    await expect(this.howToMeasureTab).toHaveAttribute('aria-selected', 'true');
    await expect(this.howToMeasureTab).toHaveClass(/active/);
    await expect(this.measurePanel).toBeVisible();
    await this.actions.markVerified(this.howToMeasureTab, 'Active HOW TO MEASURE Tab');

    await expect(this.measureFigureImg).toBeVisible();
    await expect(this.measureStepsContainer).toBeVisible();

    const figBox = await this.measureFigureImg.boundingBox();
    const stepsBox = await this.measureStepsContainer.boundingBox();
    expect(figBox && stepsBox, 'Figure and measuring steps should have bounding boxes').toBeTruthy();
    if (figBox && stepsBox) {
      expect(stepsBox.x, 'Measuring points should appear on the left of the body figure').toBeLessThan(
        figBox.x,
      );
    }

    await expect(this.measureStepRows).toHaveCount(expectedPoints.length);
    for (let i = 0; i < expectedPoints.length; i += 1) {
      const row = this.measureStepRows.nth(i);
      const expected = expectedPoints[i];
      await expect(row).toContainText(expected.number);
      await expect(row).toContainText(expected.heading);
      await expect(row).toContainText(expected.description);
    }
    await this.actions.markVerified(this.measureStepsContainer, 'Measuring Points 1–4');
    await this.actions.markVerified(this.measureFigureImg, 'Body Diagram (Points 1–4)');

    const measureTip = this.measurePanel.locator('.fi-sg-fit-tip');
    await expect(measureTip).toBeVisible();
    await expect(measureTip).toHaveText(expectedFitTip);
    await this.actions.markVerified(measureTip, 'Fit Tip Note');

    await expect(this.footerAddToBagButton).toBeVisible();
    await expect(this.footerAddToBagButton).toBeDisabled();
    await this.actions.markVerified(this.footerAddToBagButton, 'Disabled ADD TO BAG Button');
  }

  public async close(): Promise<void> {
    await this.actions.click(this.closeButton, 'Size Guide Close (×) Button');
    await expect(this.dialog).toBeHidden();
    await expect(this.overlay).not.toHaveClass(/\bopen\b/);
  }
}
