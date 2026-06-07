import { readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import type { ServerResponse } from "node:http";

const MIME_TYPES: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
};

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, MCP-Session-Id",
};

export function sendJson(response: ServerResponse, body: unknown, status = 200) {
  response.writeHead(status, {
    ...corsHeaders,
    "Content-Type": "application/json",
  });
  response.end(JSON.stringify(body));
}

export async function sendStreamedText(
  response: ServerResponse,
  text: string,
  chunkDelayMs: number,
) {
  response.writeHead(200, {
    ...corsHeaders,
    "Content-Type": "text/plain; charset=utf-8",
  });

  const chunks = text.match(/.{1,24}(\s|$)|\S+/g) || [text];
  for (const chunk of chunks) {
    response.write(chunk);
    await new Promise((resolveDelay) => setTimeout(resolveDelay, chunkDelayMs));
  }
  response.end();
}

export async function sendStaticAsset(
  response: ServerResponse,
  clientDist: string,
  pathname: string,
) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = resolve(clientDist, `.${requestedPath}`);

  if (!filePath.startsWith(clientDist)) {
    sendJson(response, { error: "Not found" }, 404);
    return;
  }

  try {
    const file = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extname(filePath)] || "application/octet-stream",
    });
    response.end(file);
  } catch {
    const file = await readFile(join(clientDist, "index.html"));
    response.writeHead(200, { "Content-Type": "text/html" });
    response.end(file);
  }
}
