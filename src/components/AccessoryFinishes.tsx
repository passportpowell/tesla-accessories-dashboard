import { chooseAccessoryFinish, finishGroups } from '../lib/accessoryFinishes';
import type { Product } from '../lib/model';
import { useGarage } from '../lib/store';

export function AccessoryFinishes({ product }: { product: Product }) {
  const { state, update } = useGarage();
  const groups = finishGroups(product.id, state).flatMap((group) =>
    group.selected ? [{ ...group, selected: group.selected }] : [],
  );
  if (!groups.length) return null;

  return (
    <div className="accessory-finishes">
      {groups.map(({ id, label, options, selected, note }) => (
        <div className="accessory-finish" key={id}>
          <label>
            <span>{label}</span>
            <select
              aria-label={label + ' for ' + product.name}
              value={selected.id}
              onChange={(event) => {
                const finish = event.target.value;
                update((current) =>
                  chooseAccessoryFinish(current, product, id, finish),
                );
              }}
            >
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {selected.colour && (
            <span
              className="finish-swatch"
              style={{ backgroundColor: selected.colour }}
              aria-hidden="true"
            />
          )}
          {selected.url && (
            <a href={selected.url} target="_blank" rel="noopener noreferrer">
              View {selected.label} at supplier
            </a>
          )}
          {id === 'finish' &&
            selected.id !== options[0]?.id &&
            !selected.photo && (
              <small>See the supplier for a photo of this finish.</small>
            )}
          {note && <small>{note}</small>}
        </div>
      ))}
    </div>
  );
}
