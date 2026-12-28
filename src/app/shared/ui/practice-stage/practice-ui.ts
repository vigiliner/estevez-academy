/** What every "Practica sin riesgo" shares: how its controls look, in both themes. */

const BUTTON =
  'min-h-11 cursor-pointer rounded-lg px-4 py-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-(--practice-ring) focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50';

/** The step Vigiliner expects. Each practice brings its color in `--practice`. */
export const MAIN_BUTTON = `${BUTTON} bg-(--practice) text-left font-semibold text-white hover:brightness-125`;
export const PLAIN_BUTTON = `${BUTTON} border border-gray-500 bg-surface text-left font-medium text-heading hover:bg-surface-hover`;
export const DANGER_BUTTON = `${BUTTON} bg-red-700 font-semibold text-white hover:bg-red-800`;
export const TEXT_INPUT =
  'mt-1 h-11 w-full rounded-lg border border-gray-500 bg-surface px-3 text-base text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-(--practice-ring)';
export const OPTION_BOX =
  'flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-gray-500 bg-surface px-3 text-sm transition-colors hover:bg-surface-hover has-checked:border-(--practice-ring) has-checked:bg-accent-muted has-checked:font-semibold has-focus-visible:ring-2 has-focus-visible:ring-(--practice-ring)';
/** A panel that asks something inside the practice. */
export const DIALOG_BOX =
  'animate-fade-in-up min-w-0 rounded-xl border-2 border-(--practice-ring) bg-surface-alt p-4 focus:outline-none';
export const ERROR_TEXT = 'text-sm font-medium text-red-700 dark:text-red-300';

/** A moment of the story: what happens and what the reader is asked to do. */
export interface PracticeStep {
  readonly id: string;
  /** Its hour, its date or its short name. */
  readonly mark: string;
  readonly title: string;
  readonly text: string;
}

/** A moment that teaches something. */
export interface PracticeMission<Id extends string = string> extends PracticeStep {
  readonly id: Id;
  /** What the reader takes away, said when the moment is solved. */
  readonly learnt: string;
}

/** How the story ends. */
export interface PracticeEnding {
  readonly title: string;
  /** With no mistakes, and with some. */
  readonly clean: string;
  readonly again: string;
}
