# Shopping Bag & Checkout Test Plan

## Application Overview

Fabindia's Shopping Bag (`/cart`) and Shopify Checkout flow allow guest shoppers to review added items, modify line quantities with live Bill Details recalculation, check PIN code delivery ETAs, toggle GST invoice fields, inspect checkout contact/delivery/shipping/payment/order summary sections without submitting an order, return via browser Back, and remove items to restore an empty bag.

## Test Scenarios

### 1. Shopping Bag & Checkout

**Seed:** `tests/seed.spec.ts`

#### 1.1. tc-cart-003-bag-and-checkout

**File:** `tests/ui-testing/cart/tc-cart-003-bag-and-checkout.spec.ts`

**Steps:**
  1. Open `https://www.fabindia.com/products/blue-cotton-hand-block-printed-slim-fit-short-kurta-20312660`.
     - expect: Product page displays title `Blue Cotton Hand Block Printed Slim Fit Short Kurta` and a ₹ price.
  2. Click size `M`.
     - expect: `M` shows as selected.
  3. Click `ADD TO BAG` (`Qty: 1`).
     - expect: Header bag icon shows `1`.
  4. Click the bag icon in the header.
     - expect: `My Shopping Bag (1)` page opens.
  5. Inspect the left product box below `My Shopping Bag (1)`.
     - expect: Shows product image, name, `Blue · M`, quantity box `– 1 +`, ₹ price matching step 1, `15-days return available`, heart icon, and bin icon (and `Get it by <date>` when PIN is already set).
  6. Inspect the `BILL DETAILS` box on the right.
     - expect: `Total MRP` equals `item price × qty`, `Delivery Fee` shows `FREE` when `Total MRP >= ₹999`, and `TOTAL AMOUNT` equals `Total MRP + Delivery Fee`.
  7. Click `+` once in the product quantity box.
     - expect: Quantity shows `2`, heading becomes `My Shopping Bag (2)`, item unit price stays unchanged, and `Total MRP` / `TOTAL AMOUNT` equal `2 × item price`.
  8. Click `–` once in the product quantity box.
     - expect: Quantity returns to `1`, heading becomes `My Shopping Bag (1)`, and `TOTAL AMOUNT` equals `item price`.
  9. Locate/click the PIN code input next to `Deliver to`.
     - expect: PIN code field shows with an `APPLY` button.
  10. Type `560001` and click `APPLY`.
      - expect: PIN `560001` is applied and the product box shows `Get it by <date>`.
  11. Tick `Use GST invoice` below `BILL DETAILS`.
      - expect: Checkbox checks and `Enter GSTIN`, `Enter Business Name`, and `Confirm & Save` appear below it.
  12. Untick `Use GST invoice`.
      - expect: Checkbox unchecks and `PROCEED TO CHECKOUT` shows directly below `Use GST invoice`.
  13. Click `PROCEED TO CHECKOUT`.
      - expect: Checkout opens with Fabindia logo, `Contact` (`Sign in`, `Email`), and `Fabcoins, Gift Card & Order Summary` total.
  14. Inspect `Delivery` section below `Contact`.
      - expect: Shows `First name`, `Last name`, `Country/Region (India)`, `Address`, `Apartment, suite, etc.`, `City`, `State`, `PIN code`, `Phone`, and `Save this information for next time` checkbox.
  15. Inspect `Shipping method` section below `Delivery`.
      - expect: Shows `"Enter your shipping address to view available shipping methods."`.
  16. Inspect `Payment` section below `Shipping method`.
      - expect: Shows `"All transactions are secure and encrypted."`, `Razorpay Secure (UPI, Card, Int'l Card, Apple Pay)` and `Cash on Delivery (COD)`, and Billing address options `Same as shipping address` & `Use a different billing address`.
  17. Check/open `Fabcoins, Gift Card & Order Summary`.
      - expect: Shows item, quantity `1`, and `INR ₹<amount>` equal to `TOTAL AMOUNT` from step 8.
  18. Scroll to the bottom without clicking `Pay now`.
      - expect: `Pay now` button shows the same total as step 17.
  19. Press browser `Back` button.
      - expect: `My Shopping Bag (1)` page shows with the product box on the left.
  20. Click the bin icon at the top right of the product box.
      - expect: Product box disappears and page shows `"Your shopping bag is empty"` with `"CONTINUE SHOPPING"`, leaving test data clean.
