import { test as baseTest } from '@fixtures/base.fixture';
import { CartPage } from '@pages/cart.page';
import { CheckoutPage } from '@pages/checkout.page';
import { GoogleAuthPage } from '@pages/google-auth.page';
import { HomePage } from '@pages/home.page';
import { ProductDetailPage } from '@pages/product-detail.page';
import { SearchResultsPage } from '@pages/search-results.page';

export interface PageFixtures {
  homePage: HomePage;
  searchResultsPage: SearchResultsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  googleAuthPage: GoogleAuthPage;
}

export const test = baseTest.extend<PageFixtures>({
  homePage: async ({ page, highlighter }, use) => {
    await use(new HomePage(page, highlighter));
  },
  searchResultsPage: async ({ page, highlighter }, use) => {
    await use(new SearchResultsPage(page, highlighter));
  },
  productDetailPage: async ({ page, highlighter }, use) => {
    await use(new ProductDetailPage(page, highlighter));
  },
  cartPage: async ({ page, highlighter }, use) => {
    await use(new CartPage(page, highlighter));
  },
  checkoutPage: async ({ page, highlighter }, use) => {
    await use(new CheckoutPage(page, highlighter));
  },
  googleAuthPage: async ({ page, highlighter }, use) => {
    await use(new GoogleAuthPage(page, highlighter));
  },
});

export { expect } from '@fixtures/base.fixture';
