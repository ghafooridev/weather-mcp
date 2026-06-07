import type { IncomingMessage, ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createWeatherMcpServer } from "./index.js";

export async function handleMcpRequest(
  request: IncomingMessage,
  response: ServerResponse,
) {
  const mcpServer = createWeatherMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  await mcpServer.connect(transport);
  await transport.handleRequest(request, response);

  response.on("close", () => {
    transport.close();
    mcpServer.close();
  });
}
