import {
  selected,
  statusOf,
  byId,
  dependencies,
  type State,
} from '../lib/model';
export function InstallPrint({ state }: { state: State }) {
  const items = selected(state).filter(
    (p) => statusOf(p, state) !== 'Installed' && !p.purchaseFamily,
  );
  const groups = [...new Set(items.map((p) => p.installGroup))];
  return (
    <>
      <h2>Install weekend checklist</h2>
      <p>
        Sequence is provisional. Fit dependencies first. Supplier instructions
        determine exact tools, panels and electrical connections.
      </p>
      {groups.map((group) => (
        <div key={group}>
          <h3>{group}</h3>
          <p>
            Shared panels: Unassessed · Electrical connection: Unassessed ·
            Tools: Unassessed · Time / risk: Unassessed
          </p>
          {items
            .filter((p) => p.installGroup === group)
            .sort((a, b) => a.dependencies.length - b.dependencies.length)
            .map((p) => (
              <p key={p.id}>
                {state.installChecks[p.id] ? '☑' : '☐'} {p.name} ·
                Reversibility: {p.reversible}
                {dependencies(p, state).length
                  ? ` · Required first: ${dependencies(p, state)
                      .map((id) => byId[id]?.name)
                      .join(', ')}`
                  : ''}
              </p>
            ))}
        </div>
      ))}
    </>
  );
}
