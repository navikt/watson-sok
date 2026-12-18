import { beforeEach, describe, expect, it, vi } from "vitest";

import { RouteConfig } from "~/routeConfig";

const sjekkEksistensOgTilgang = vi.hoisted(() => vi.fn());

vi.mock("~/config/env.server", () => ({
  env: { WATSON_SAK_URL: "https://watson-sak.example.no" },
}));
vi.mock("~/logging/logging", () => ({
  logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock("./api.server", () => ({ sjekkEksistensOgTilgang }));
vi.mock("./søkeinfoSession.server", () => ({
  lagreSøkeinfoPåSession: vi.fn(),
}));

import { action } from "./eksternt-søk.api.route";

function lagRequest(origin?: string) {
  const headers = new Headers();
  if (origin) headers.set("origin", origin);
  return new Request("https://watson-sok.example.no/api/eksternt-sok", {
    method: "POST",
    headers,
    body: new URLSearchParams({ ident: "12345678901" }),
  });
}

describe("eksternt-søk action", () => {
  beforeEach(() => {
    sjekkEksistensOgTilgang.mockClear();
  });

  it("avviser forespørsel uten Origin-header", async () => {
    const response = await action({
      request: lagRequest(),
      params: {},
      context: {},
    } as never);

    expect((response as Response).headers.get("location")).toBe(
      RouteConfig.INDEX,
    );
    expect(sjekkEksistensOgTilgang).not.toHaveBeenCalled();
  });

  it("avviser forespørsel fra ukjent Origin", async () => {
    await action({
      request: lagRequest("https://evil.example.com"),
      params: {},
      context: {},
    } as never);

    expect(sjekkEksistensOgTilgang).not.toHaveBeenCalled();
  });
});
