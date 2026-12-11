import { SearchScenarioData } from '@app-types/search.types';

export const TC_SRCH_001_DATA: SearchScenarioData = {
  testCaseId: 'TC_SRCH_001',
  title: 'Product search, sort and colour filter for "Cotton Printed Short Kurta"',
  targetUrl: 'https://www.fabindia.com/',
  partialKeyword: 'chander',
  fullKeyword: 'Cotton Printed Short Kurta',
  cardsToInspectCount: 8,
  discountToleranceRupees: 1,
  expectedDefaultSizes: ['XS', 'S', 'M', 'L', 'XL'],
  expectedDefaultSort: 'Relevancy',
  sortOption: 'Price: Low to High',
  defaultDensity: 4,
  targetDensity: 3,
  filterGroup: 'COLOR',
  filterColor: 'Blue',
  preferredSize: 'M',
  allowFallbackSizeIfUnavailable: true,
  expectedBagQuantity: 1,
};
