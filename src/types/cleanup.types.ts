export type CleanupPhase = 'pre-test' | 'post-test';

export interface CleanupOptions {
  phase?: CleanupPhase;
  preferUiCartRemoval?: boolean;
  clearStorage?: boolean;
  clearCookies?: boolean;
}

export interface CleanupReport {
  phase: CleanupPhase;
  cartItemsBefore: number;
  cartItemsAfter: number;
  removedViaUi: boolean;
  clearedViaApi: boolean;
  localStorageKeysCleared: number;
  sessionStorageKeysCleared: number;
  cookiesCleared: number;
  timestamp: string;
}
