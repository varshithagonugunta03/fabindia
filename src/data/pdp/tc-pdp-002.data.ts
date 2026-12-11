import { PdpScenarioData } from '@app-types/pdp.types';

export const TC_PDP_002_DATA: PdpScenarioData = {
  testCaseId: 'TC_PDP_002',
  title: 'Product detail page: size guide, quantity, PIN code check, specifications and add to bag',
  productUrl:
    'https://www.fabindia.com/products/blue-cotton-hand-block-printed-slim-fit-short-kurta-20312660',
  expectedBreadcrumbProduct: 'Blue Cotton Hand Block Printed Slim Fit Short Kurta',
  expectedCraftLabel: 'HAND BLOCK PRINT',
  expectedProductTitle: 'Blue Cotton Hand Block Printed Slim Fit Short Kurta',
  expectedTaxNote: 'MRP incl. of all taxes',
  expectedSizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  expectedSizeChartColumns: ['Size', 'Shoulder', 'Chest', 'Waist', 'Hip'],
  expectedInchesNote: 'All measurements are in inches.',
  expectedMeasuringPoints: [
    {
      number: '1',
      heading: 'Shoulder',
      description: 'Measure from one tip of the shoulder to the other.',
    },
    {
      number: '2',
      heading: 'Chest',
      description: 'Measure under your arms, around the fullest part of your chest.',
    },
    {
      number: '3',
      heading: 'Waist',
      description:
        'Measure around the waist, above the belly button along the slimmest part, without tightening the measuring tape.',
    },
    {
      number: '4',
      heading: 'Hip',
      description: 'Measure around the largest circumference at hips.',
    },
  ],
  expectedFitTipNote:
    'Slim Fit runs true to size. Regular & Comfort Fits run large; size down for a closer fit.',
  invalidPincode: '12345',
  expectedInvalidPincodeMessage: 'Please enter a valid 6-digit pincode.',
  validPincode: '560001',
  expectedSpecificationKeys: [
    'Size & Fit',
    'Material',
    'Craft',
    'Pattern',
    'Neck',
    'Sleeves',
    'Top Wear Fit',
    'Top Wear Length',
    'Care Instructions',
  ],
  targetSize: 'M',
  targetQuantity: 2,
};
