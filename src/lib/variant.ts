import { useSyncExternalStore } from 'react';

const subscribe = (changed: () => void) => {
  window.addEventListener('popstate', changed);
  return () => window.removeEventListener('popstate', changed);
};

export function useVariant<const T extends string>(...ids: [T, ...T[]]): T {
  const chosen = useSyncExternalStore(subscribe, () => new URLSearchParams(window.location.search).get('variant'));
  return ids.find((id) => id === chosen || id.endsWith(`-${chosen}`)) ?? ids[0];
}
