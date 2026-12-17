import type { KnipConfig } from "knip";

const config: KnipConfig = {
  ignore: ["scripts/generate-mock-person.js"],
  playwright: {
    entry: ["app/**/*.spec.{ts,tsx}"],
  },
};

export default config;
