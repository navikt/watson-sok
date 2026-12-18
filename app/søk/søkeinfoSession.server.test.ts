import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("~/config/env.server", () => ({
  env: { IDENT_SESSION_SECRET: "test-secret" },
}));

const hentNavIdent = vi.fn<(request: Request) => Promise<string>>();
vi.mock("~/auth/innlogget-bruker.server", () => ({
  hentNavIdent: (request: Request) => hentNavIdent(request),
}));

import {
  hentSøkedataFraSession,
  lagreSøkeinfoPåSession,
} from "./søkeinfoSession.server";

const søkeinfo = {
  ident: "12345678901",
  tilgang: "OK" as const,
  harUtvidetTilgang: true,
  bekreftetBegrunnetTilgang: true,
};

async function lagreSomBruker(navIdent: string) {
  hentNavIdent.mockResolvedValue(navIdent);
  const setCookie = await lagreSøkeinfoPåSession(
    søkeinfo,
    new Request("http://localhost/"),
  );
  return setCookie.split(";")[0];
}

function requestMedCookie(cookie: string) {
  return new Request("http://localhost/", { headers: { Cookie: cookie } });
}

describe("søkeinfoSession", () => {
  beforeEach(() => hentNavIdent.mockReset());

  it("returnerer søkeinfo til samme bruker som lagret den", async () => {
    const cookie = await lagreSomBruker("A111111");
    hentNavIdent.mockResolvedValue("A111111");

    const data = await hentSøkedataFraSession(requestMedCookie(cookie));

    expect(data).toEqual(søkeinfo);
  });

  it("gjenbruker ikke søkeinfo og tilgang fra en annen bruker", async () => {
    const cookie = await lagreSomBruker("A111111");
    hentNavIdent.mockResolvedValue("B222222");

    const data = await hentSøkedataFraSession(requestMedCookie(cookie));

    expect(data).toEqual({
      ident: null,
      tilgang: null,
      harUtvidetTilgang: false,
      bekreftetBegrunnetTilgang: false,
    });
  });

  it("ignorerer cookie som ikke er signert av oss", async () => {
    hentNavIdent.mockResolvedValue("A111111");

    const data = await hentSøkedataFraSession(
      requestMedCookie("sokeinfo=ugyldig"),
    );

    expect(data.ident).toBeNull();
    expect(data.bekreftetBegrunnetTilgang).toBe(false);
  });
});
