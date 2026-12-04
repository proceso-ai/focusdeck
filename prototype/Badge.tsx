import { Badge as Tag } from '../src/components/ui';

// Raised above the phone's bottom navigation; nothing else in the app sits in this corner.
export function Badge({ feature, fakes }: { feature: string; fakes: number }) {
  return (
    <div
      data-prototype-badge
      style={{
        position: 'fixed',
        right: 'var(--space-12)',
        bottom: 'calc(var(--space-32) * 2 + var(--space-12) + env(safe-area-inset-bottom))',
        zIndex: 'var(--z-dialog)',
        borderRadius: 'var(--radius-pill)',
        background: 'var(--surface-1)',
        boxShadow: 'var(--shadow-md)',
        pointerEvents: 'none',
      }}
    >
      <Tag shape="status" tone="accent">
        Prototype · {feature} · {fakes} {fakes === 1 ? 'fake' : 'fakes'}
      </Tag>
    </div>
  );
}
