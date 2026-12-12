import { createMcpHandler } from "@modelcontextprotocol/server";
import { authenticateKey } from "@/lib/mcp/keys";
import { createServer } from "@/lib/mcp/tools";

export const runtime = "nodejs";

async function handle(request: Request) {
  // 拒绝通常是浏览器自带的 Origin 请求头
  if (request.headers.has("origin")) return new Response(null, { status: 403 });

  const identity = await authenticateKey(request.headers.get("authorization"));
  if (!identity) return new Response(null, {
    status: 401, headers: { "WWW-Authenticate": 'Bearer realm="ClassWayX MCP"', "Cache-Control": "no-store" },
  });

  const handler = createMcpHandler(() => createServer(identity.userId, identity.scope));
  const response = await handler.fetch(request);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export { handle as GET, handle as POST, handle as DELETE };
