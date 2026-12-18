import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createPortfolioServer } from '@/lib/mcp/server';

// This shared, per-instance ceiling limits bursts, not distributed abuse.
// Configure a hosting-provider rate limit before a public launch (see docs/mcp.md).
let windowStart = Date.now();
let requestCount = 0;

function allowedOrigins() {
  const origins = ['https://porteriverson.com', 'https://www.porteriverson.com', 'http://localhost:3000', 'http://127.0.0.1:3000'];
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host) origins.push(`https://${host}`);
  }
  return [...origins, ...(process.env.MCP_ALLOWED_ORIGINS ?? '').split(',').map((value) => value.trim()).filter(Boolean)];
}

function headers(request: Request) {
  const result = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin', 'X-Content-Type-Options': 'nosniff' });
  const origin = request.headers.get('origin');
  if (origin && allowedOrigins().includes(origin)) {
    result.set('Access-Control-Allow-Origin', origin);
    result.set('Access-Control-Allow-Methods', 'POST, GET, DELETE, OPTIONS');
    result.set('Access-Control-Allow-Headers', 'Content-Type, MCP-Protocol-Version, MCP-Session-Id, Accept, Last-Event-ID');
    result.set('Access-Control-Expose-Headers', 'MCP-Protocol-Version, MCP-Session-Id');
  }
  return result;
}

function rejection(request: Request, status: number, message: string, extra?: Record<string, string>) {
  const responseHeaders = headers(request);
  for (const [key, value] of Object.entries(extra ?? {})) responseHeaders.set(key, value);
  return Response.json({ error: message }, { status, headers: responseHeaders });
}

function checkRequest(request: Request) {
  if (process.env.MCP_ENABLED === 'false') return rejection(request, 503, 'Portfolio MCP is disabled.');
  const origins = allowedOrigins();
  const host = request.headers.get('host') ?? new URL(request.url).host;
  if (!origins.some((origin) => new URL(origin).host === host)) return rejection(request, 403, 'Host not allowed.');
  const origin = request.headers.get('origin');
  if (origin && !origins.includes(origin)) return rejection(request, 403, 'Origin not allowed.');
  return null;
}

export async function POST(request: Request) {
  const denied = checkRequest(request);
  if (denied) return denied;
  const now = Date.now();
  if (now - windowStart >= 60_000) { windowStart = now; requestCount = 0; }
  if (++requestCount > 120) return rejection(request, 429, 'Too many requests. Try again shortly.', { 'Retry-After': String(Math.max(1, Math.ceil((60_000 - (now - windowStart)) / 1000))) });

  const server = createPortfolioServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    maxRequestBodySize: 16 * 1024,
  });
  try {
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    const responseHeaders = new Headers(response.headers);
    headers(request).forEach((value, key) => responseHeaders.set(key, value));
    return new Response(response.body, { status: response.status, headers: responseHeaders });
  } catch {
    // Do not log visitor queries or include internal errors in public responses.
    return rejection(request, 500, 'Unable to process the MCP request.');
  } finally {
    await server.close();
  }
}

// Stateless JSON mode has no persistent event stream or session to delete.
export function GET(request: Request) {
  return checkRequest(request) ?? rejection(request, 405, 'Use an MCP client with Streamable HTTP POST. Connection instructions: https://porteriverson.com/connect', { Allow: 'POST, OPTIONS' });
}

export const DELETE = GET;

export function OPTIONS(request: Request) {
  return checkRequest(request) ?? new Response(null, { status: 204, headers: headers(request) });
}
