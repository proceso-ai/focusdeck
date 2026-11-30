import type { RequestHandler } from 'msw';
import { setupWorker } from 'msw/browser';
import { createRoot } from 'react-dom/client';
import { Badge } from './Badge';

const fakes = import.meta.glob<{ handlers: RequestHandler[] }>(['./fakes/**/*.ts', '!./fakes/**/*.test.ts'], { eager: true });
const session = import.meta.glob<{ handlers: RequestHandler[] }>('./session.ts', { eager: true });

setupWorker(...[...Object.values(session), ...Object.values(fakes)].flatMap((fake) => fake.handlers))
  .start({ onUnhandledFrame: 'bypass', quiet: true })
  .then(() => {
    createRoot(document.body.appendChild(document.createElement('div'))).render(
      <Badge feature={import.meta.env.VITE_PROTOTYPE_FEATURE ?? ''} fakes={Object.keys(fakes).length} />,
    );
    return import('../src/main');
  });
