import type { IncomingMessage, ServerResponse } from "node:http";

// The API package is ESM while this entry is compiled to CJS by Vercel,
// so load the Express app lazily instead of require()-ing it.
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const { app } = await import("../apps/api/src/index.js");
  const expressApp = app as unknown as (req: IncomingMessage, res: ServerResponse) => void;
  expressApp(req, res);
}
