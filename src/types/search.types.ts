export type SortOptionLabel =
  | 'Relevancy'
  | 'Best Seller'
  | 'Price: Low to High'
  | 'Price: High to Low'
  | "What's New"
  | 'Discount';

export type GridDensityValue = 3 | 4 | 5;

export interface SearchScenarioData {
  testCaseId: string;
  title: string;
  targetUrl: string;
  partialKeyword: string;
  fullKeyword: string;
  cardsToInspectCount: number;
  discountToleranceRupees: number;
  expectedDefaultSizes: string[];
  sortOption: SortOptionLabel;
  expectedDefaultSort: SortOptionLabel;
  defaultDensity: GridDensityValue;
  targetDensity: GridDensityValue;
  filterGroup: string;
  filterColor: string;
  preferredSize: string;
  allowFallbackSizeIfUnavailable: boolean;
  expectedBagQuantity: number;
}
