import { FormEvent, useState } from "react";

type Mode = "alerts" | "forecast";

async function readStreamingText(
  url: string,
  onChunk: (chunk: string) => void,
): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) {
    const data = (await response.json()) as { error?: string };
    throw new Error(data.error || `Request failed with ${response.status}`);
  }

  if (!response.body) {
    onChunk(await response.text());
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }

  const finalChunk = decoder.decode();
  if (finalChunk) onChunk(finalChunk);
}

export default function App() {
  const [mode, setMode] = useState<Mode>("alerts");
  const [stateCode, setStateCode] = useState("CA");
  const [latitude, setLatitude] = useState("37.7749");
  const [longitude, setLongitude] = useState("-122.4194");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult("");

    try {
      const url =
        mode === "alerts"
          ? `/api/alerts/stream?state=${encodeURIComponent(stateCode)}`
          : `/api/forecast/stream?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`;

      await readStreamingText(url, (chunk) => {
        setResult((current) => current + chunk);
      });
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : String(requestError),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="panel">
        <div className="title-row">
          <div>
            <p className="eyebrow">Local MCP tool client</p>
            <h1>Weather</h1>
          </div>
          <div className="status">NWS</div>
        </div>

        <div className="tabs" aria-label="Weather tools">
          <button
            className={mode === "alerts" ? "active" : ""}
            type="button"
            onClick={() => setMode("alerts")}
          >
            Alerts
          </button>
          <button
            className={mode === "forecast" ? "active" : ""}
            type="button"
            onClick={() => setMode("forecast")}
          >
            Forecast
          </button>
        </div>

        <form className="tool-form" onSubmit={submit}>
          {mode === "alerts" ? (
            <label>
              State
              <input
                maxLength={2}
                onChange={(event) => setStateCode(event.target.value.toUpperCase())}
                pattern="[A-Za-z]{2}"
                placeholder="CA"
                required
                value={stateCode}
              />
            </label>
          ) : (
            <div className="grid">
              <label>
                Latitude
                <input
                  inputMode="decimal"
                  onChange={(event) => setLatitude(event.target.value)}
                  placeholder="37.7749"
                  required
                  value={latitude}
                />
              </label>
              <label>
                Longitude
                <input
                  inputMode="decimal"
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="-122.4194"
                  required
                  value={longitude}
                />
              </label>
            </div>
          )}

          <button className="primary" disabled={loading} type="submit">
            {loading ? "Loading..." : "Run tool"}
          </button>
        </form>
      </section>

      <section className="result-panel">
        <div className="result-header">
          <span>Result</span>
          <span>{mode === "alerts" ? "get_alerts" : "get_forecast"}</span>
        </div>
        {error ? <pre className="error">{error}</pre> : null}
        {result ? <pre>{result}</pre> : null}
        {!error && !result ? (
          <div className="empty">Choose a tool and run it.</div>
        ) : null}
      </section>
    </main>
  );
}
