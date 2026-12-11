export interface CartBillDetailsSnapshot {
  totalMrp: number;
  productDiscount: number;
  deliveryFeeText: string;
  deliveryFeeValue: number;
  totalAmount: number;
}

export interface CartProductBoxSnapshot {
  title: string;
  color: string | null;
  size: string | null;
  quantity: number;
  unitPriceText: string;
  unitPriceValue: number;
  etaText: string;
  returnPolicyText: string;
  hasImage: boolean;
  hasHeartIcon: boolean;
  hasBinIcon: boolean;
}

export interface CheckoutOrderSummarySnapshot {
  itemTitle: string;
  itemVariant: string;
  itemQuantity: string;
  subtotalValue: number;
  totalText: string;
  totalValue: number;
}

export interface CartCheckoutScenarioData {
  testCaseId: string;
  title: string;
  productUrl: string;
  expectedProductTitle: string;
  targetSize: string;
  initialQuantity: number;
  incrementedQuantity: number;
  decrementedQuantity: number;
  freeShippingThreshold: number;
  pincode: string;
  expectedEmptyBagMessage: string;
  expectedContinueShoppingText: string;
}
