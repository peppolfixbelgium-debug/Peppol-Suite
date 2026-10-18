import { nodeRequestToWebRequest } from "../usage.js";
import { handleAdminUsersRequest } from "../_lib/admin-users-handler.js";
import { handleCrmRequest } from "../_lib/crm-handler.js";

type VercelRequest = { method?: string; url?: string; headers: Record<string, string | string[] | undefined>; body?: unknown; query?: Record<string, unknown>; [key: string]: unknown };
type VercelResponse = { statusCode?: number; setHeader(name: string, value: string | string[]): VercelResponse; end(body?: string): void };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

function routeSegments(req: VercelRequest, request: Request): string[] {
  const value = req.query?.path;
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === "string" && value) return value.split("/").filter(Boolean);
  const pathname = new URL(request.url).pathname;
  const prefix = "/api/admin/";
  return (pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname).split("/").filter(Boolean);
}

async function send(response: Response, res: VercelResponse): Promise<void> {
  res.statusCode = response.status;
  response.headers.forEach((value, name) => res.setHeader(name, value));
  res.end(await response.text());
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const request = await nodeRequestToWebRequest(req);
  const segments = routeSegments(req, request);
  let response: Response;
  if (segments.length === 1 && segments[0] === "users") {
    response = await handleAdminUsersRequest(request);
  } else if (segments[0] === "crm") {
    response = await handleCrmRequest(request);
  } else {
    response = json({ error: "Admin endpoint not found." }, 404);
  }
  await send(response, res);
}
