import data from '../data/accessory-finishes.json';
import { statusOf, type Product, type State } from './model';

type Finish = {
  id: string;
  label: string;
  colour?: string;
  url: string;
  photo?: boolean;
  wheels?: '19' | '20' | '21';
};

type FinishGroup = {
  id: string;
  label: string;
  note?: string;
  options: Finish[];
};

const inventory = data as Record<
  string,
  { checkedAt: string; groups: FinishGroup[] }
>;

export function finishGroups(productId: string, state: State) {
  return (inventory[productId]?.groups ?? []).map((group) => {
    const options = group.options.filter(
      (finish) =>
        !finish.wheels ||
        state.profile.wheels === 'Unknown' ||
        finish.wheels === state.profile.wheels,
    );
    const decision = state.decisions[productId];
    const saved =
      decision?.finishes?.[group.id] ??
      (group.id === 'finish' ? decision?.previewVariant : undefined);
    return {
      ...group,
      options,
      selected: options.find((finish) => finish.id === saved) ?? options.at(0),
    };
  });
}

export function chooseAccessoryFinish(
  state: State,
  product: Product,
  group: string,
  finish: string,
): State {
  if (
    !finishGroups(product.id, state)
      .find((entry) => entry.id === group)
      ?.options.some((option) => option.id === finish)
  ) {
    return state;
  }
  const decision = state.decisions[product.id];
  return {
    ...state,
    decisions: {
      ...state.decisions,
      [product.id]: {
        ...(decision ?? { notes: '', status: statusOf(product, state) }),
        finishes: { ...decision?.finishes, [group]: finish },
      },
    },
  };
}

export function selectedFinish(
  productId: string,
  state: State,
  groupId = 'finish',
) {
  return finishGroups(productId, state).find(({ id }) => id === groupId)
    ?.selected;
}
