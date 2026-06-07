import type { IncomingMessage, ServerResponse } from "node:http";
import type { URL } from "node:url";
import { config } from "./config.js";
import { sendJson, sendStreamedText } from "./httpResponses.js";
import { getAlertsText, getForecastText } from "./weather.js";

export async function handleApiRequest(
  request: IncomingMessage,
  response: ServerResponse,
  url: URL,
): Promise<boolean> {
  if (request.method !== "GET") {
    return false;
  }

  if (url.pathname === "/api/alerts" || url.pathname === "/api/alerts/stream") {
    const state = url.searchParams.get("state")?.trim();
    if (!state || !/^[a-zA-Z]{2}$/.test(state)) {
      sendJson(response, { error: "state must be a two-letter US state code" }, 400);
      return true;
    }

    const text = await getAlertsText(state);
    if (url.pathname.endsWith("/stream")) {
      await sendStreamedText(response, text, config.streamChunkDelayMs);
    } else {
      sendJson(response, { text });
    }
    return true;
  }

  if (
    url.pathname === "/api/forecast" ||
    url.pathname === "/api/forecast/stream"
  ) {
    const latitude = Number(url.searchParams.get("latitude"));
    const longitude = Number(url.searchParams.get("longitude"));

    if (!isValidCoordinate(latitude, -90, 90) || !isValidCoordinate(longitude, -180, 180)) {
      sendJson(response, { error: "latitude and longitude must be valid numbers" }, 400);
      return true;
    }

    const text = await getForecastText(latitude, longitude);
    if (url.pathname.endsWith("/stream")) {
      await sendStreamedText(response, text, config.streamChunkDelayMs);
    } else {
      sendJson(response, { text });
    }
    return true;
  }

  return false;
}

function isValidCoordinate(value: number, min: number, max: number) {
  return Number.isFinite(value) && value >= min && value <= max;
}
