/** Ids of the makes with the most vehicles in El Salvador. */
export const COMMON_MAKES = ["toyota", "nissan", "honda", "kia"];

const rank = (makeId: string) => {
  const index = COMMON_MAKES.indexOf(makeId);
  return index === -1 ? COMMON_MAKES.length : index;
};

/** Puts the common makes first and leaves the rest in the order they had. */
export const byCommonMake = (a: string, b: string) => rank(a) - rank(b);
