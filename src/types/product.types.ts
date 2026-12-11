export interface PriceRange {
  min: number;
  max: number;
  rawText: string;
}

export interface ProductCardSnapshot {
  index: number;
  title: string;
  href: string;
  hasVisibleImage: boolean;
  currentPriceText: string;
  currentPriceRange: PriceRange;
  comparePriceText: string | null;
  comparePriceValue: number | null;
  discountBadgeText: string | null;
  discountPercentage: number | null;
  selectedColor: string | null;
  availableColors: string[];
}

export interface DiscountValidationResult {
  cardIndex: number;
  title: string;
  badgePercent: number;
  salePrice: number;
  originalPrice: number;
  expectedSalePrice: number;
  deltaRupees: number;
  hasStrikethroughStyle: boolean;
}

export interface QuickAddResult {
  cardIndex: number;
  title: string;
  requestedSize: string;
  selectedSize: string;
  usedFallbackSize: boolean;
  availableSizes: string[];
  priceText: string;
}

export interface CartItemSnapshot {
  title: string;
  color: string | null;
  size: string | null;
  quantity: number;
  priceText: string;
  priceValue: number;
}
