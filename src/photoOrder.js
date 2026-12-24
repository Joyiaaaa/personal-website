export function buildPlaybackOrder(works, previousIndex = null) {
  const placeKeys = works.map(({ place, src }) => place?.split(" · ")[0] || src);
  const remaining = works.map((_, index) => index);
  const counts = new Map();
  for (const key of placeKeys) counts.set(key, (counts.get(key) ?? 0) + 1);

  let lastPlace = placeKeys[previousIndex];
  const order = [];
  while (remaining.length) {
    // If one location needs every other slot, choose it while it can still alternate.
    const mostFrequent = [...counts].find(([, count]) => count > remaining.length / 2)?.[0];
    const eligible = remaining.filter((index) => placeKeys[index] !== lastPlace);
    const alternating = mostFrequent ? eligible.filter((index) => placeKeys[index] === mostFrequent) : [];
    const options = alternating.length ? alternating : eligible.length ? eligible : remaining;
    const chosen = options[Math.floor(Math.random() * options.length)];

    order.push(chosen);
    lastPlace = placeKeys[chosen];
    counts.set(lastPlace, counts.get(lastPlace) - 1);
    remaining.splice(remaining.indexOf(chosen), 1);
  }
  return order;
}
