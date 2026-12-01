/**
 * The front-page search deep link (PER-2532): https://starfagrunnur.is/?q=<term>#search fills the „Skoða störf og
 * flokka“ search, runs it and scrolls to it; an exact ÍSTARF21 code also opens that group's detail panel. This is
 * what the WebSite SearchAction in src/app/layout.tsx promises. Pure helpers, no DOM.
 *
 * The term is data: it is only ever set as the input's value and sent URL-encoded to /api/v1/search, never put in
 * HTML. It is trimmed and cut to MAX_QUERY_LENGTH.
 */

/** Longer than any occupation title or code anyone types; the API itself refuses more than 200. */
export const MAX_QUERY_LENGTH = 100;

/** An ÍSTARF21 code: 1–4 digits (bálkur, deild, klasi, starfaflokkur). */
const ISTARF_CODE = /^\d{1,4}$/;

/** The ?q= term from a location.search string, trimmed and length-limited; null when there is none. */
export function readQueryParam(search: string): string | null {
  let raw: string | null;
  try {
    raw = new URLSearchParams(search).get("q");
  } catch {
    return null;
  }
  const term = (raw ?? "").trim().slice(0, MAX_QUERY_LENGTH).trim();
  return term === "" ? null : term;
}

/** The term itself when it is exactly an ÍSTARF21 code („22“, „2522“), else null. */
export function exactIstarfCode(term: string): string | null {
  const t = term.trim();
  return ISTARF_CODE.test(t) ? t : null;
}

/**
 * The URL to show while typing (history.replaceState): ?q=<term>#search for a term, and no q at all for an empty
 * box. Other parameters are kept. Returns path + search + hash, same origin.
 */
export function urlWithQuery(href: string, term: string): string {
  const url = new URL(href);
  const t = term.trim().slice(0, MAX_QUERY_LENGTH);
  if (t) {
    url.searchParams.set("q", t);
    url.hash = "search";
  } else {
    url.searchParams.delete("q");
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
