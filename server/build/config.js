import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const DEFAULT_PORT = 8081;
const rootDir = fileURLToPath(new URL("../..", import.meta.url));
export const config = {
    port: Number(process.env.PORT || DEFAULT_PORT),
    clientDist: resolve(rootDir, "client/dist"),
    streamChunkDelayMs: 35,
};
