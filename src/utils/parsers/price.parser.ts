import { DiscountValidationResult, PriceRange } from '@app-types/product.types';

export function parseRupeeAmount(rawText: string): number {
  const cleaned = rawText.replace(/[^\d.]/g, '');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    throw new Error(`Unable to parse rupee amount from "${rawText}".`);
  }
  return value;
}

export function parsePriceRange(rawText: string): PriceRange {
  const matches = [...rawText.matchAll(/₹\s*([\d,]+(?:\.\d+)?)/g)];
  if (matches.length === 0) {
    throw new Error(`No ₹ price values found in "${rawText}".`);
  }
  const values = matches.map((m) => parseRupeeAmount(m[1]));
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    rawText: rawText.trim(),
  };
}

export function parseDiscountPercentage(badgeText: string): number {
  const match = badgeText.match(/(\d+(?:\.\d+)?)\s*%/);
  if (!match) {
    throw new Error(`Unable to parse discount percentage from "${badgeText}".`);
  }
  return Number.parseFloat(match[1]);
}

export function validateDiscountCalculation(params: {
  cardIndex: number;
  title: string;
  badgeText: string;
  salePriceText: string;
  originalPriceText: string;
  hasStrikethroughStyle: boolean;
  toleranceRupees: number;
}): DiscountValidationResult {
  const badgePercent = parseDiscountPercentage(params.badgeText);
  const salePrice = parseRupeeAmount(params.salePriceText);
  const originalPrice = parseRupeeAmount(params.originalPriceText);
  const expectedSalePrice = originalPrice * (1 - badgePercent / 100);
  const deltaRupees = Math.abs(salePrice - expectedSalePrice);

  if (!params.hasStrikethroughStyle) {
    throw new Error(
      `Discounted card "${params.title}" original price (${params.originalPriceText}) lacks strikethrough formatting.`,
    );
  }
  if (deltaRupees > params.toleranceRupees) {
    throw new Error(
      `Discount math mismatch for "${params.title}": badge=${badgePercent}%, original=${originalPrice}, ` +
        `sale=${salePrice}, expected≈${expectedSalePrice.toFixed(2)}, delta=${deltaRupees.toFixed(2)} > ±₹${params.toleranceRupees}.`,
    );
  }

  return {
    cardIndex: params.cardIndex,
    title: params.title,
    badgePercent,
    salePrice,
    originalPrice,
    expectedSalePrice,
    deltaRupees,
    hasStrikethroughStyle: params.hasStrikethroughStyle,
  };
}
