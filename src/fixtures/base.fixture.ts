import { test as baseTest } from '@playwright/test';
import { envConfig } from '@config/env.config';
import { TestDataCleaner } from '@utils/cleanup/test-data-cleaner';
import { ElementHighlighter } from '@utils/highlight/element-highlighter';

export interface BaseFixtures {
  highlighter: ElementHighlighter;
  testDataCleaner: TestDataCleaner;
}

export const test = baseTest.extend<BaseFixtures>({
  highlighter: async ({ page }, use, testInfo) => {
    const isHeaded = testInfo.project.use.headless === false || process.argv.includes('--headed');
    const highlighter = new ElementHighlighter(page, isHeaded, envConfig.highlight);
    await use(highlighter);
    await highlighter.clear();
  },

  testDataCleaner: [
    async ({ page, context, highlighter }, use, testInfo) => {
      const cleaner = new TestDataCleaner(page, context, highlighter);
      await cleaner.ensureCleanPreTestState();

      try {
        await use(cleaner);
      } finally {
        const report = cleaner.hasCompletedPostCleanup
          ? null
          : await cleaner.cleanupAfterTest({
              phase: 'post-test',
              preferUiCartRemoval: false,
            });
        await highlighter.clear();
        if (report) {
          await testInfo.attach('post-test-cleanup-report', {
            body: JSON.stringify(report, null, 2),
            contentType: 'application/json',
          });
        }
      }
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
