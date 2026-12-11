import { CartCheckoutScenarioData } from '@app-types/cart-checkout.types';

export const TC_CART_003_DATA: CartCheckoutScenarioData = {
  testCaseId: 'TC_CART_003',
  title:
    'Shopping bag: quantity, bill details, PIN code, GST, checkout page and remove item (no order placed)',
  productUrl:
    'https://www.fabindia.com/products/blue-cotton-hand-block-printed-slim-fit-short-kurta-20312660',
  expectedProductTitle: 'Blue Cotton Hand Block Printed Slim Fit Short Kurta',
  targetSize: 'M',
  initialQuantity: 1,
  incrementedQuantity: 2,
  decrementedQuantity: 1,
  freeShippingThreshold: 999,
  pincode: '560001',
  expectedEmptyBagMessage: 'Your shopping bag is empty',
  expectedContinueShoppingText: 'CONTINUE SHOPPING',
};
