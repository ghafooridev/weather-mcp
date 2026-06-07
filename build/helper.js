const USER_AGENT = "weather-app/1.0";
export const NWS_API_BASE = "https://api.weather.gov";
export async function makeNWSRequest(url) {
    const headers = {
        "User-Agent": USER_AGENT,
        Accept: "application/geo+json",
    };
    try {
        const response = await fetch(url, { headers });
        if (!response.ok) {
            const body = await response.text();
            return {
                data: null,
                error: `NWS request failed with ${response.status} ${response.statusText}: ${body.slice(0, 300)}`,
            };
        }
        return { data: (await response.json()) };
    }
    catch (error) {
        console.error("Error making NWS request:", error);
        return {
            data: null,
            error: error instanceof Error ? error.message : String(error),
        };
    }
}
// Format alert data
export function formatAlert(feature) {
    const props = feature.properties;
    return [
        `Event: ${props.event || "Unknown"}`,
        `Area: ${props.areaDesc || "Unknown"}`,
        `Severity: ${props.severity || "Unknown"}`,
        `Status: ${props.status || "Unknown"}`,
        `Headline: ${props.headline || "No headline"}`,
        "---",
    ].join("\n");
}
