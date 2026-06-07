const USER_AGENT = "weather-app/1.0";
export const NWS_API_BASE = "https://api.weather.gov";

export interface NwsResult<T> {
  data: T | null;
  error?: string;
}

export async function makeNwsRequest<T>(url: string): Promise<NwsResult<T>> {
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
    return { data: (await response.json()) as T };
  } catch (error) {
    console.error("Error making NWS request:", error);
    return {
      data: null,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

interface AlertFeature {
  properties: {
    event?: string;
    areaDesc?: string;
    severity?: string;
    status?: string;
    headline?: string;
  };
}

export function formatAlert(feature: AlertFeature): string {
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

export interface ForecastPeriod {
  name?: string;
  temperature?: number;
  temperatureUnit?: string;
  windSpeed?: string;
  windDirection?: string;
  shortForecast?: string;
}

export interface AlertsResponse {
  features: AlertFeature[];
}

export interface PointsResponse {
  properties: {
    forecast?: string;
  };
}

export interface ForecastResponse {
  properties: {
    periods: ForecastPeriod[];
  };
}
