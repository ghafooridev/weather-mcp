import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createWeatherMcpServer } from "./index.js";

async function main() {
    const transport = new StdioServerTransport();
    const server = createWeatherMcpServer();
    await server.connect(transport);
    console.error("Weather MCP Server running on stdio");
  }
  
  main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
  });
