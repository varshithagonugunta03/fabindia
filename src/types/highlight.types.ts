export type HighlightKind = 'action' | 'assert' | 'hover' | 'drag';

export interface HighlightOptions {
  /** Human-readable description of the field and action shown in the floating badge. */
  label: string;
  /** Semantic color mode for the overlay border/pill. */
  kind?: HighlightKind;
  /** How long (ms) to keep the highlight visible before proceeding when headed. */
  holdMs?: number;
  /** Keep highlight active until explicitly cleared (or next highlight replaces it). */
  sticky?: boolean;
}
