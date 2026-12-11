import { expect, Locator } from '@playwright/test';
import { ProductCardSnapshot } from '@app-types/product.types';

export function assertNonDecreasingCardPrices(cards: ProductCardSnapshot[]): void {
  if (cards.length < 2) {
    throw new Error(`Expected at least 2 cards to verify sort order, got ${cards.length}.`);
  }

  for (let i = 1; i < cards.length; i += 1) {
    const prev = cards[i - 1];
    const curr = cards[i];
    expect(
      curr.currentPriceRange.min,
      `Card #${i + 1} ("${curr.title}": ${curr.currentPriceText}) should be >= Card #${i} ("${prev.title}": ${prev.currentPriceText})`,
    ).toBeGreaterThanOrEqual(prev.currentPriceRange.min);
  }
}

export async function assertGridColumnsPerRow(
  gridLocator: Locator,
  cardLocators: Locator,
  expectedColumns: number,
): Promise<void> {
  const columnCount = await gridLocator.evaluate((el) => {
    const cols = getComputedStyle(el).gridTemplateColumns.trim();
    return cols ? cols.split(/\s+/).length : 0;
  });
  expect(columnCount, `Grid CSS column count should be ${expectedColumns}`).toBe(expectedColumns);

  const count = await cardLocators.count();
  if (count > expectedColumns) {
    const rowTops: number[] = [];
    for (let i = 0; i <= expectedColumns; i += 1) {
      const box = await cardLocators.nth(i).boundingBox();
      if (!box) {
        throw new Error(`Card #${i + 1} bounding box unavailable while checking ${expectedColumns}/row layout.`);
      }
      rowTops.push(Math.round(box.y));
    }

    const firstRowTop = rowTops[0];
    for (let i = 1; i < expectedColumns; i += 1) {
      expect(
        Math.abs(rowTops[i] - firstRowTop),
        `Card #${i + 1} should align on row 1 (y=${rowTops[i]} vs ${firstRowTop})`,
      ).toBeLessThanOrEqual(8);
    }

    expect(
      rowTops[expectedColumns],
      `Card #${expectedColumns + 1} should wrap onto row 2 below row 1 (${firstRowTop})`,
    ).toBeGreaterThan(firstRowTop + 20);
  }
}
