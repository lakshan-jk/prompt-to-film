// Factory: pick the provider set by env. Default "mock" → runs with no keys.
import { config } from "../config.js";
import { mockProviders } from "./mock.js";
import { realProviders } from "./real.js";
import type { Providers } from "./types.js";

export function getProviders(): Providers {
  return config.providerMode === "real" ? realProviders : mockProviders;
}
