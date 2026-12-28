// Chercher par demi-pixels. Le plafond réel dépend aussi de la question et de l’écran en CSS.
export function largestReadingSize(fits: (px: number) => boolean) {
  let low = 10;
  let high = 20;
  while (low < high) {
    const trial = Math.ceil(low + high) / 2;
    if (fits(trial)) low = trial;
    else high = trial - 0.5;
  }
  return low;
}
