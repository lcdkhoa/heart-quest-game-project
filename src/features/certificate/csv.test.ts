import { describe, expect, it } from "vitest";
import { sanitizeCell, toCsv } from "./csv";

describe("csv", () => {
  it("quotes every cell, doubles quotes, uses BOM and CRLF", () => {
    expect(toCsv([['a"b', 1]])).toBe('﻿"a""b","1"');
    expect(toCsv([["x"], ["y"]])).toBe('﻿"x"\r\n"y"');
  });

  it("neutralises formula injection in strings only", () => {
    expect(sanitizeCell("=SUM(A1)")).toBe("'=SUM(A1)");
    for (const c of ["+1", "-1", "@a"]) expect(sanitizeCell(c).startsWith("'")).toBe(true);
    expect(sanitizeCell(-5)).toBe("-5");
    expect(sanitizeCell("An")).toBe("An");
    expect(toCsv([["=1+1"]])).toBe('﻿"\'=1+1"');
  });
});
