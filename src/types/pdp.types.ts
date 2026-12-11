export interface PdpProductSummary {
  craftLabel: string;
  title: string;
  priceText: string;
  priceValue: number;
  taxNoteText: string;
}

export interface SizeOptionSnapshot {
  size: string;
  inStock: boolean;
  hasStrikethrough: boolean;
  isSelected: boolean;
}

export interface PinCheckOutcome {
  pincode: string;
  deliveryText: string;
  deliveryDate: string;
  codText: string;
}

export interface ProductDetailsSnapshot {
  specificationKeys: string[];
  hasSeeMoreButton: boolean;
  descriptionText: string;
  craftDetailsText: string;
}

export interface PdpScenarioData {
  testCaseId: string;
  title: string;
  productUrl: string;
  expectedBreadcrumbProduct: string;
  expectedCraftLabel: string;
  expectedProductTitle: string;
  expectedTaxNote: string;
  expectedSizes: string[];
  expectedSizeChartColumns: string[];
  expectedInchesNote: string;
  expectedMeasuringPoints: Array<{
    number: string;
    heading: string;
    description: string;
  }>;
  expectedFitTipNote: string;
  invalidPincode: string;
  expectedInvalidPincodeMessage: string;
  validPincode: string;
  expectedSpecificationKeys: string[];
  targetSize: string;
  targetQuantity: number;
}
