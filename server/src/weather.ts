import {
  AlertsResponse,
  ForecastPeriod,
  ForecastResponse,
  makeNwsRequest,
  NWS_API_BASE,
  PointsResponse,
  formatAlert,
} from "./helper.js";

export async function getAlertsText(state: string): Promise<string> {
  const stateCode = state.toUpperCase();
  const alertsUrl = `${NWS_API_BASE}/alerts?area=${stateCode}`;
  const alertsResult = await makeNwsRequest<AlertsResponse>(alertsUrl);
  const alertsData = alertsResult.data;

  if (!alertsData) {
    return `Failed to retrieve alerts data: ${alertsResult.error || "Unknown error"}`;
  }

  const features = alertsData.features || [];
  if (!features.length) {
    return `No active alerts for ${stateCode}`;
  }

  const formattedAlerts = features.map(formatAlert);
  return `Active alerts for ${stateCode}:\n\n${formattedAlerts.join("\n")}`;
}

export async function getForecastText(
  latitude: number,
  longitude: number,
): Promise<string> {
  const pointsUrl = `${NWS_API_BASE}/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`;
  const pointsResult = await makeNwsRequest<PointsResponse>(pointsUrl);
  const pointsData = pointsResult.data;

  if (!pointsData) {
    return `Failed to retrieve grid point data for coordinates: ${latitude}, ${longitude}. This location may not be supported by the NWS API (only US locations are supported). Error: ${pointsResult.error || "Unknown error"}`;
  }

  const forecastUrl = pointsData.properties?.forecast;
  if (!forecastUrl) {
    return "Failed to get forecast URL from grid point data";
  }

  const forecastResult = await makeNwsRequest<ForecastResponse>(forecastUrl);
  const forecastData = forecastResult.data;
  if (!forecastData) {
    return `Failed to retrieve forecast data: ${forecastResult.error || "Unknown error"}`;
  }

  const periods = forecastData.properties?.periods || [];
  if (periods.length === 0) {
    return "No forecast periods available";
  }

  const formattedForecast = periods.map((period: ForecastPeriod) =>
    [
      `${period.name || "Unknown"}:`,
      `Temperature: ${period.temperature || "Unknown"}°${period.temperatureUnit || "F"}`,
      `Wind: ${period.windSpeed || "Unknown"} ${period.windDirection || ""}`,
      `${period.shortForecast || "No forecast available"}`,
      "---",
    ].join("\n"),
  );

  return `Forecast for ${latitude}, ${longitude}:\n\n${formattedForecast.join("\n")}`;
}
