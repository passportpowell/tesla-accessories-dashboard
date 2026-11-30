import { useEffect } from 'react';
import { Command } from 'cmdk';
import { Search, X } from 'lucide-react';
import { products, modes, themes, money } from '../lib/model';
import { useGarage } from '../lib/store';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pages: readonly string[];
  onNavigate: (page: string) => void;
  onOpenProduct: (id: string) => void;
};

export function CommandPalette({
  open,
  onOpenChange,
  pages,
  onNavigate,
  onOpenProduct,
}: Props) {
  const { update, notice } = useGarage();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search garage, pages, themes, and accessories"
    >
      <div className="cmdk-header">
        <Search size={16} aria-hidden="true" />
        <Command.Input placeholder="Jump to page, switch theme or search 230 accessories…" />
        <button
          type="button"
          className="icon-button"
          aria-label="Close command menu"
          onClick={() => onOpenChange(false)}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
      <Command.List>
        <Command.Empty>
          No matching pages, controls, or accessories found.
        </Command.Empty>
        <Command.Group heading="Pages">
          {pages.map((page) => (
            <Command.Item
              key={`page-${page}`}
              value={`page ${page}`}
              onSelect={() => {
                onNavigate(page);
                onOpenChange(false);
              }}
            >
              <span>{page}</span>
              <span className="muted">View</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Themes">
          {themes.map((theme) => (
            <Command.Item
              key={`theme-${theme}`}
              value={`theme ${theme}`}
              onSelect={() => {
                update((s) => ({ ...s, theme }));
                notice(`Theme switched to ${theme}`);
                onOpenChange(false);
              }}
            >
              <span>Theme: {theme}</span>
              <span className="muted">Appearance</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Build lenses">
          {modes.map((mode) => (
            <Command.Item
              key={`mode-${mode}`}
              value={`build lens ${mode}`}
              onSelect={() => {
                update((s) => ({ ...s, mode }));
                notice(`Build lens set to ${mode}`);
                onOpenChange(false);
              }}
            >
              <span>Lens: {mode}</span>
              <span className="muted">Priority</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Accessories">
          {products.map((p) => (
            <Command.Item
              key={p.id}
              value={`${p.name} ${p.brand} ${p.category} ${p.carArea}`}
              onSelect={() => {
                onOpenProduct(p.id);
                onOpenChange(false);
              }}
            >
              <span>{p.name}</span>
              <span className="muted">
                {p.carArea}
                {p.numericPrice !== null
                  ? ` · ${money(p.discountPrice ?? p.numericPrice, p.currency)}`
                  : ''}
              </span>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
