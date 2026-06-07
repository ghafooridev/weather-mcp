import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { makeNWSRequest, NWS_API_BASE } from "./helper.js";
import { formatAlert } from "./helper.js";
// Create server instance
const server = new McpServer({
    name: "weather",
    version: "1.0.0",
});
// Register weather tools
server.registerTool("get_alerts", {
    description: "Get weather alerts for a state",
    inputSchema: {
        state: z
            .string()
            .length(2)
            .describe("Two-letter state code (e.g. CA, NY)"),
    },
}, async ({ state }) => {
    const stateCode = state.toUpperCase();
    const alertsUrl = `${NWS_API_BASE}/alerts?area=${stateCode}`;
    const alertsResult = await makeNWSRequest(alertsUrl);
    const alertsData = alertsResult.data;
    if (!alertsData) {
        return {
            content: [
                {
                    type: "text",
                    text: `Failed to retrieve alerts data: ${alertsResult.error || "Unknown error"}`,
                },
            ],
        };
    }
    const features = alertsData.features || [];
    if (!features.length) {
        return {
            content: [
                {
                    type: "text",
                    text: `No active alerts for ${stateCode}`,
                },
            ],
        };
    }
    const formattedAlerts = features.map(formatAlert);
    const alertsText = `Active alerts for ${stateCode}:\n\n${formattedAlerts.join("\n")}`;
    return {
        content: [
            {
                type: "text",
                text: alertsText,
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
    // Get grid point data
    const pointsUrl = `${NWS_API_BASE}/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`;
    const pointsResult = await makeNWSRequest(pointsUrl);
    const pointsData = pointsResult.data;
    if (!pointsData) {
        return {
            content: [
                {
                    type: "text",
                    text: `Failed to retrieve grid point data for coordinates: ${latitude}, ${longitude}. This location may not be supported by the NWS API (only US locations are supported). Error: ${pointsResult.error || "Unknown error"}`,
                },
            ],
        };
    }
    const forecastUrl = pointsData.properties?.forecast;
    if (!forecastUrl) {
        return {
            content: [
                {
                    type: "text",
                    text: "Failed to get forecast URL from grid point data",
                },
            ],
        };
    }
    // Get forecast data
    const forecastResult = await makeNWSRequest(forecastUrl);
    const forecastData = forecastResult.data;
    if (!forecastData) {
        return {
            content: [
                {
                    type: "text",
                    text: `Failed to retrieve forecast data: ${forecastResult.error || "Unknown error"}`,
                },
            ],
        };
    }
    const periods = forecastData.properties?.periods || [];
    if (periods.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: "No forecast periods available",
                },
            ],
        };
    }
    // Format forecast periods
    const formattedForecast = periods.map((period) => [
        `${period.name || "Unknown"}:`,
        `Temperature: ${period.temperature || "Unknown"}°${period.temperatureUnit || "F"}`,
        `Wind: ${period.windSpeed || "Unknown"} ${period.windDirection || ""}`,
        `${period.shortForecast || "No forecast available"}`,
        "---",
    ].join("\n"));
    const forecastText = `Forecast for ${latitude}, ${longitude}:\n\n${formattedForecast.join("\n")}`;
    return {
        content: [
            {
                type: "text",
                text: forecastText,
            },
        ],
    };
});
export default server;
