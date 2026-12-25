/** The first edition of each crop, named when editions came in; its name is not shown. */
const UNNAMED = 'Draft (unverified)';

/** An edition's season as shown on screen: empty for the first, hand-written edition. */
export function editionName(season: string | null | undefined): string {
  return !season || season === UNNAMED ? '' : season;
}
