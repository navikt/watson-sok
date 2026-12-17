import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("~/config/env.server", () => ({
  BACKEND_API_URL: "http://backend",
  skalBrukeMockdata: false,
}));
vi.mock("~/auth/access-token", () => ({
  getBackendOboToken: vi.fn().mockResolvedValue("obo-token"),
}));
vi.mock("~/logging/logging", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
}));

import { logger } from "~/logging/logging";

import { sjekkEksistensOgTilgang } from "./api.server";

describe("sjekkEksistensOgTilgang", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 404 })),
    );
  });

  it("logger ingen deler av identen", async () => {
    const ident = "12345678901";

    await sjekkEksistensOgTilgang({
      ident,
      request: new Request("http://localhost/"),
      navCallId: "id",
      traceLogging: false,
    });

    const loggetTekst = JSON.stringify(vi.mocked(logger.info).mock.calls);
    expect(loggetTekst).not.toContain(ident.substring(0, 6));
    expect(loggetTekst).not.toMatch(/\d{6}/);
  });
});
