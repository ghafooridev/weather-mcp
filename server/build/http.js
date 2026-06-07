import { createServer } from "node:http";
import { URL } from "node:url";
import { handleApiRequest } from "./apiRoutes.js";
import { config } from "./config.js";
import { corsHeaders, sendJson, sendStaticAsset } from "./httpResponses.js";
import { handleMcpRequest } from "./mcpHttp.js";
const server = createServer(async (request, response) => {
    const url = new URL(request.url || "/", `http://${request.headers.host}`);
    if (request.method === "OPTIONS") {
        response.writeHead(204, corsHeaders);
        response.end();
        return;
    }
    try {
        if (url.pathname === "/mcp") {
            await handleMcpRequest(request, response);
            return;
        }
        if (await handleApiRequest(request, response, url))
            return;
        await sendStaticAsset(response, config.clientDist, url.pathname);
    }
    catch (error) {
        sendJson(response, { error: error instanceof Error ? error.message : String(error) }, 500);
    }
});
server.listen(config.port, () => {
    console.log(`Weather app running at http://localhost:${config.port}`);
    console.log(`MCP Streamable HTTP endpoint: http://localhost:${config.port}/mcp`);
});
