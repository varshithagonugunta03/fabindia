# Product Detail Page (PDP) Test Plan

## Application Overview

Fabindia's Product Detail Page enables guest shoppers to inspect craft attribution, pricing, colour swatches, stock availability across sizes, interactive Size Guide measurements (Inches/CM and How to Measure guide), quantity adjustments, PIN code delivery & COD availability checks, product specifications & craft storytelling, and add-to-bag validation.

## Test Scenarios

### 1. Product Detail Page (PDP)

**Seed:** `tests/seed.spec.ts`

#### 1.1. tc-pdp-002-product-detail-flow

**File:** `tests/ui-testing/pdp/tc-pdp-002-product-detail-flow.spec.ts`

**Steps:**
  1. Open `https://www.fabindia.com/products/blue-cotton-hand-block-printed-slim-fit-short-kurta-20312660`.
     - expect: Product page opens with breadcrumb `Home / All Products / Blue Cotton Hand Block Printed Slim Fit Short Kurta`.
  2. Inspect the product info block on the right.
     - expect: Shows craft label `HAND BLOCK PRINT`, product title, ₹ price, and `MRP incl. of all taxes`.
  3. Inspect the `COLOR` and `SIZE` sections.
     - expect: `COLOR` displays a swatch; `SIZE` displays `XS S M L XL XXL` and `Size Guide` link; out-of-stock sizes show a strikethrough.
  4. Click `Size Guide`.
     - expect: Side panel opens with `SIZE CHART` and `HOW TO MEASURE` tabs, columns `Size, Shoulder, Chest, Waist, Hip`, and `All measurements are in inches.`.
  5. Click the `CM / INCHES` toggle (`CM`).
     - expect: Measurement values in the table update to centimetres.
  6. Click the `HOW TO MEASURE` tab.
     - expect: Tab becomes active/underlined, body figure shows on the right, 4 measuring points show on the left, fit tip note shows, and a disabled `ADD TO BAG` button appears at the bottom.
  7. Click `×` at the top right of the size guide panel.
     - expect: Size guide panel closes and the product page shows.
  8. Click `–` next to quantity (starting at `1`).
     - expect: `–` is disabled and quantity remains `1`.
  9. Click `+` next to quantity twice.
     - expect: Quantity displays `3`.
  10. Click `–` next to quantity once.
      - expect: Quantity displays `2`.
  11. Inspect/click the PIN code field next to Deliver to.
      - expect: Field `Enter your PIN code` shows with an `APPLY` button.
  12. Enter `12345` and click `APPLY`.
      - expect: Red message `Please enter a valid 6-digit pincode.` displays under the field.
  13. Clear the field, enter `560001`, and click `APPLY`.
      - expect: `Checking...` state resolves to `Deliver to 560001 . Get it by <date>` and `Cash on Delivery is available`.
  14. Scroll down to `Product Details`.
      - expect: `SPECIFICATIONS` shows `Size & Fit`, `Material`, `Craft`, `Pattern`, `Neck`, `Sleeves`, `Top Wear Fit`, `Top Wear Length`, `Care Instructions`, and `See More`.
  15. Inspect the right column of `Product Details` next to `SPECIFICATIONS`.
      - expect: `DESCRIPTION` heading with paragraph and `CRAFT DETAILS` heading below it with paragraph.
  16. Scroll back up and click `ADD TO BAG` without selecting a size.
      - expect: Prompt `Please select a size` shows.
  17. Click size `M`.
      - expect: `M` displays as selected.
  18. Click `ADD TO BAG` (qty `2`).
      - expect: Added-to-bag confirmation appears and header bag icon shows `2`.
  19. Click the bag icon in the header.
      - expect: Bag displays `Blue Cotton Hand Block Printed Slim Fit Short Kurta` with size `M` and quantity `2`.
  20. Inspect the bag subtotal.
      - expect: Subtotal equals `2 × price from step 2`.
