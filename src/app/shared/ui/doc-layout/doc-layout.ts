/**
 * Width of a documentation page (product docs and user manual). The hero and the body share it so
 * their left edges line up. It grows with the screen (896 → 1024 px from 1280, 1152 px from 1536)
 * so wide monitors don't show two empty margins; `DocContent` bumps its text size at the same
 * breakpoints to keep the longer lines comfortable to read.
 */
export const DOC_PAGE_CONTAINER = 'mx-auto max-w-4xl px-4 sm:px-6 xl:max-w-5xl 2xl:max-w-6xl';
