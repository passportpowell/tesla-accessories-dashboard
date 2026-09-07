import {
  firstWaveNames,
  products,
  prepareBlankCanvas,
  type State,
} from './model';
export const recommendedIds = new Set(
  products.filter((p) => firstWaveNames.includes(p.name)).map((p) => p.id),
);
// Recommendations are suggestions only. Never add them to the user's build.
export function seedRecommendations(state: State): State {
  const prepared = prepareBlankCanvas(state);
  return prepared.recommendationsSeed
    ? prepared
    : { ...prepared, recommendationsSeed: true };
}
