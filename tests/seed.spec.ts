import { test } from '@fixtures/pages.fixture';

test('seed - guest lands on Fabindia homepage', async ({ homePage }) => {
  await homePage.openAndVerify('https://www.fabindia.com/');
});
