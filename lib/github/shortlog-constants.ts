/**
 * The shortlog's numbers, apart from the fetch in `shortlog.ts`, which is server-only: the
 * card is a client component and needs them too.
 */

/** How far back the card looks. A month moves every week; a year barely moves at all. */
export const SHORTLOG_DAYS = 30

/** The rows drawn. The rest are counted on one line, so the card keeps the apps' height. */
export const SHORTLOG_ROWS = 5
