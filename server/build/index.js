import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getAlertsText, getForecastText } from "./weather.js";
export function createWeatherMcpServer() {
    const server = new McpServer({
        name: "weather",
        version: "1.0.0",
    });
    server.registerTool("get_alerts", {
        description: "Get weather alerts for a state",
        inputSchema: {
            state: z
                .string()
                .length(2)
                .describe("Two-letter state code (e.g. CA, NY)"),
        },
    }, async ({ state }) => {
        return {
            content: [
                {
                    type: "text",
                    text: await getAlertsText(state),
                },
            ],
        };
    });
    server.registerTool("get_forecast", {
        description: "Get weather forecast for a location",
        inputSchema: {
            latitude: z
                .number()
                .min(-90)
                .max(90)
                .describe("Latitude of the location"),
            longitude: z
                .number()
                .min(-180)
                .max(180)
                .describe("Longitude of the location"),
        },
    }, async ({ latitude, longitude }) => {
        return {
            content: [
                {
                    type: "text",
                    text: await getForecastText(latitude, longitude),
                },
            ],
        };
    });
    return server;
}
