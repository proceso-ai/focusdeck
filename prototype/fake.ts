import { bypass, http, type PathParams } from 'msw';
import type { z } from 'zod';

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
export type FakeRequest = { params: PathParams; url: URL; body: unknown; headers: Headers };

async function read(request: Request, params: PathParams): Promise<FakeRequest> {
  const body: unknown = request.method === 'GET' ? undefined : await request.json().catch(() => undefined);
  return { params, url: new URL(request.url), body, headers: request.headers };
}

export const notFound = (what: string) => Response.json({ error: `${what} not found` }, { status: 404 });

export async function real<S extends z.ZodType>(schema: S, path: string, request: FakeRequest): Promise<z.infer<S>> {
  const response = await fetch(bypass(new Request(new URL(path, request.url), { headers: request.headers })));
  if (!response.ok) throw response;
  return schema.parse(await response.json());
}

const answer = (run: () => Promise<Response>) => run().catch((error: unknown) => (error instanceof Response ? error : Promise.reject(error)));

type Answer<S extends z.ZodType> = z.infer<S> | Response;

export function standIn<S extends z.ZodType>(method: Method, path: string, schema: S, respond: (request: FakeRequest) => Answer<S> | Promise<Answer<S>>) {
  return http[method](path, ({ request, params }) =>
    answer(async () => {
      const result = await respond(await read(request, params));
      return result instanceof Response ? result : Response.json(schema.parse(result));
    }),
  );
}

export function overlay<S extends z.ZodType>(
  method: Method,
  path: string,
  schema: S,
  change: (real: unknown, request: FakeRequest) => z.infer<S> | Promise<z.infer<S>>,
) {
  return http[method](path, ({ request, params }) =>
    answer(async () => {
      const response = await fetch(bypass(request.clone()));
      if (!response.ok) return response;
      return Response.json(schema.parse(await change(await response.json(), await read(request, params))));
    }),
  );
}
