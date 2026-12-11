# Search & Product Listing (PLP) Test Plan

## Application Overview

Fabindia's storefront search and product listing experience enables guest shoppers to discover products via predictive autocomplete suggestions, browse keyword results, inspect discount pricing and quick-add sizes, sort and change grid density, filter by colour, preserve state across browser history/reload, and quick-add items directly into the shopping bag.

## Test Scenarios

### 1. Search & Product Listing (PLP)

**Seed:** `tests/seed.spec.ts`

#### 1.1. tc-srch-001-cotton-printed-short-kurta

**File:** `tests/ui-testing/search/tc-srch-001-cotton-printed-short-kurta.spec.ts`

**Steps:**
  1. Navigate to `https://www.fabindia.com/` as a guest with an empty bag at 1440×900.
     - expect: Homepage displays the Fabindia logo in the header and the top banner "Free shipping for all orders above ₹999".
  2. Click the header Search field.
     - expect: Search overlay opens with focus/cursor in the search input and a close (`×`) button at the right end.
  3. Type the partial keyword `chander`.
     - expect: Suggestion panel displays CATEGORIES, TRENDING SEARCHES, TOP PRODUCTS, and a "View all (N) products" control.
  4. Scroll the TOP PRODUCTS carousel to the right (swipe or arrow click).
     - expect: Additional tiles slide into view when scrollable (or track scroll behaviour when 4 tiles fill the row).
  5. Click `×` in the search field.
     - expect: Search overlay closes and the homepage remains visible.
  6. Click Search, type `Cotton Printed Short Kurta`, and press Enter.
     - expect: Search results page opens with breadcrumb `Home / Search`.
  7. Read the results header.
     - expect: Header displays `Cotton Printed Short Kurta (N items)`, and `Filter`, `4 / row`, and `Sort by: Relevancy` controls appear above the grid.
  8. Inspect the first 8 product cards.
     - expect: Each card renders an image, a title containing `Kurta`, and a ₹ price.
  9. Locate a card with a discount badge.
     - expect: Shows sale price before strikethrough original price; sale price equals original price minus badge % (±₹1).
  10. Hover over the first product card.
      - expect: Size chips (`XS S M L XL`) and an `ADD` button appear on the card.
  11. Click `Sort by: Relevancy` and choose `Price: Low to High`.
      - expect: Sort label updates to `Price: Low to High`.
  12. Compare prices across the first 8 cards.
      - expect: Prices increase (non-decreasing) from left to right, row by row.
  13. Drag the `4 / row` slider to the left end (`3 / row`).
      - expect: Label changes to `3 / row` and the grid displays 3 cards per row.
  14. Click `Filter`, then expand `COLOR`.
      - expect: `FILTER BY` panel opens and `COLOR` group expands showing colours with item counts.
  15. Tick `Blue` and click `APPLY`.
      - expect: Panel closes, header count changes to `(M items)`, a `Blue ×` chip appears, and button reads `Filter (1)`.
  16. Inspect the first 8 filtered cards.
      - expect: Each card shows a Blue product.
  17. Press browser Back.
      - expect: Results page renders without the Blue filter.
  18. Press browser Forward, then refresh with `F5`.
      - expect: Blue filter and `Price: Low to High` sort remain applied, and header count equals `M` from step 15.
  19. Hover over the first filtered card, pick size `M` (or fallback enabled size if unavailable on current inventory), and click `ADD`.
      - expect: Added confirmation state/drawer appears and header bag icon shows `1`.
  20. Click the bag icon in the header.
      - expect: Bag page displays 1 item matching the card's name, chosen size, and price from step 19.
