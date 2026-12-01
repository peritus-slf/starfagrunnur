/**
 * The ?q= deep link on the front page (PER-2532): parsing, exact-code detection and the URL kept while typing.
 */
import { describe, expect, it } from "vitest";
import { MAX_QUERY_LENGTH, exactIstarfCode, readQueryParam, urlWithQuery } from "@/lib/deep-link";

describe("readQueryParam", () => {
  it("reads a free-text term, decoded and trimmed", () => {
    expect(readQueryParam("?q=hj%C3%BAkrunarfr%C3%A6%C3%B0ingur")).toBe("hjúkrunarfræðingur");
    expect(readQueryParam("?q=++b%C3%B3kari++")).toBe("bókari");
  });

  it("reads a code", () => {
    expect(readQueryParam("?q=22")).toBe("22");
    expect(readQueryParam("?utm_source=spunagreind&q=2522")).toBe("2522");
  });

  it("is null without a term", () => {
    expect(readQueryParam("")).toBeNull();
    expect(readQueryParam("?q=")).toBeNull();
    expect(readQueryParam("?q=%20%20")).toBeNull();
    expect(readQueryParam("?other=1")).toBeNull();
  });

  it("cuts a long term to the limit", () => {
    const term = readQueryParam(`?q=${"a".repeat(500)}`);
    expect(term).toHaveLength(MAX_QUERY_LENGTH);
  });

  it("returns markup as plain text, never interpreted", () => {
    // React sets it as the input's value; it is never rendered as HTML.
    expect(readQueryParam("?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E")).toBe("<img src=x onerror=alert(1)>");
  });
});

describe("exactIstarfCode", () => {
  it("accepts 1–4 digit codes", () => {
    for (const code of ["3", "22", "222", "2522"]) expect(exactIstarfCode(code)).toBe(code);
    expect(exactIstarfCode(" 22 ")).toBe("22");
  });

  it("rejects anything else", () => {
    for (const term of ["12345", "22a", "hjúkrun", "2 2", "-22", "22.1", ""]) {
      expect(exactIstarfCode(term), term).toBeNull();
    }
  });
});

describe("urlWithQuery", () => {
  it("puts the term in ?q= and the #search anchor, keeping other parameters", () => {
    expect(urlWithQuery("https://starfagrunnur.is/", "bókari")).toBe("/?q=b%C3%B3kari#search");
    expect(urlWithQuery("https://starfagrunnur.is/?utm=x#search", "22")).toBe("/?utm=x&q=22#search");
  });

  it("drops q when the box is emptied", () => {
    expect(urlWithQuery("https://starfagrunnur.is/?q=22#search", "")).toBe("/#search");
    expect(urlWithQuery("https://starfagrunnur.is/?utm=x&q=22", "  ")).toBe("/?utm=x");
  });
});
