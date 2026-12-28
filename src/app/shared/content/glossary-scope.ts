import { Signal } from '@angular/core';

/** The page being read: says whose glossary its texts use. Provided by the page itself. */
export abstract class GlossaryScope {
  abstract readonly glossaryFamily: Signal<string | undefined>;
}
