/**
 * Field-to-source evidence for the converter UI.
 *
 * Extraction (`extract.ts`) produces field values from plain text and keeps no
 * source spans, so this module re-searches the document's own text items for
 * the focused field's value. Text items carry real pdf.js geometry
 * (normalized to the page), so a match can be highlighted on the rendered
 * preview. When no honest match exists — edited value, derived default,
 * generic code, or a text-only source with no geometry — the result says so
 * instead of inventing a position. Presentation only: nothing here feeds
 * conversion, validation or quota.
 */

/** One pdf.js text item, positioned as fractions of its page (top-left origin). */
export interface SourceTextItem {
  page: number;
  text: string;
  /** Null when geometry is unavailable (text-only source, rotated page). */
  rect: { left: number; top: number; width: number; height: number } | null;
}

export type SourceEvidenceStatus =
  | "found"
  | "partial"
  | "not-found"
  | "empty"
  | "generic"
  | "no-source";

export interface SourceEvidence {
  status: SourceEvidenceStatus;
  /** 1-based page of the shown match, when found/partial. */
  page: number | null;
  /** Highlight boxes as page fractions; empty when geometry is unavailable. */
  rects: { left: number; top: number; width: number; height: number }[];
  /** The source line containing the match, verbatim. */
  snippet: string | null;
  /** Index of the matched line within its page (for text-source rendering). */
  lineIndex: number | null;
  /** Total matches in the document; >1 means the shown one needs a sanity check. */
  matchCount: number;
  /** The text that actually matched (the full value, or the partial prefix). */
  matchedText: string | null;
}

const EMPTY_EVIDENCE: SourceEvidence = {
  status: "not-found",
  page: null,
  rects: [],
  snippet: null,
  lineIndex: null,
  matchCount: 0,
  matchedText: null,
};

/**
 * Field keys whose values are codes/defaults rather than text printed on the
 * invoice. Pinpointing "EUR" or "380" in the PDF would be false precision.
 */
const GENERIC_FIELD_KEYS = new Set([
  "currency",
  "invoiceTypeCode",
  "supplierCountry",
  "customerCountry",
  "paymentMeansCode",
  "taxAccountingCurrency",
]);

/** Lowercase, strip accents, keep only [a-z0-9] — spacing/punctuation-insensitive. */
export function normalizeForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const MONTHS: Record<number, string[]> = {
  1: ["january", "janvier", "januari", "jan"],
  2: ["february", "février", "februari", "feb", "fév"],
  3: ["march", "mars", "maart", "mar", "mrt"],
  4: ["april", "avril", "apr", "avr"],
  5: ["may", "mai", "mei"],
  6: ["june", "juin", "juni", "jun"],
  7: ["july", "juillet", "juli", "jul", "juil"],
  8: ["august", "août", "augustus", "aug"],
  9: ["september", "septembre", "sep", "sept"],
  10: ["october", "octobre", "oktober", "oct", "okt"],
  11: ["november", "novembre", "nov"],
  12: ["december", "décembre", "dec", "déc"],
};

/**
 * Search needles for a field value, most specific first. Dates are stored
 * ISO but printed day-first; amounts are stored `1234.56` but printed with
 * either decimal separator and optional thousands grouping (normalization
 * already erases separators, so only digit-order/trimming variants matter).
 */
export function searchVariants(value: string): string[] {
  const variants: string[] = [];
  const push = (candidate: string) => {
    const normalized = normalizeForSearch(candidate);
    if (normalized && !variants.includes(normalized)) variants.push(normalized);
  };

  push(value);

  const isoDate = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDate) {
    const [, year, month, day] = isoDate;
    push(`${day}/${month}/${year}`);
    push(`${Number(day)}/${Number(month)}/${year}`);
    for (const name of MONTHS[Number(month)] ?? []) {
      push(`${Number(day)} ${name} ${year}`);
      push(`${name} ${Number(day)} ${year}`);
    }
  }

  const amount = value.trim().match(/^-?\d+(?:[.,]\d+)?$/);
  if (amount) {
    const [whole, fraction = ""] = value.trim().replace("-", "").split(/[.,]/);
    // Printed forms may drop trailing zeros or the fraction entirely.
    const trimmed = fraction.replace(/0+$/, "");
    if (trimmed !== fraction) push(`${whole}.${trimmed}`);
    if (/^0+$/.test(fraction)) push(whole);
    // A bare rate like "21" is also printed as "21%" (same digits) — covered.
  }

  return variants;
}

interface SourceLine {
  page: number;
  index: number;
  items: SourceTextItem[];
  text: string;
  /** Normalized text plus, per normalized char, the item it came from. */
  normalized: string;
  charItem: number[];
  /** Per item: [start, end) range in the normalized string. */
  itemRanges: [number, number][];
}

/** Group items into visual lines per page (same y-tolerance idea as pdf.ts). */
export function groupSourceLines(items: SourceTextItem[]): SourceLine[] {
  const byPage = new Map<number, SourceTextItem[]>();
  for (const item of items) {
    if (!item.text.trim()) continue;
    const list = byPage.get(item.page) ?? [];
    list.push(item);
    byPage.set(item.page, list);
  }

  const lines: SourceLine[] = [];
  for (const page of [...byPage.keys()].sort((a, b) => a - b)) {
    const pageItems = byPage.get(page)!;
    const positioned = pageItems.filter((item) => item.rect);
    const unpositioned = pageItems.filter((item) => !item.rect);

    const groups: SourceTextItem[][] = [];
    for (const item of [...positioned].sort(
      (a, b) => a.rect!.top - b.rect!.top || a.rect!.left - b.rect!.left,
    )) {
      const tolerance = Math.max(item.rect!.height * 0.6, 0.004);
      const group = groups.find(
        (candidate) => Math.abs(candidate[0].rect!.top - item.rect!.top) <= tolerance,
      );
      if (group) group.push(item);
      else groups.push([item]);
    }
    // Text-only items are already whole lines, in reading order.
    for (const item of unpositioned) groups.push([item]);

    groups.forEach((group, index) => {
      const sorted = [...group].sort(
        (a, b) => (a.rect?.left ?? 0) - (b.rect?.left ?? 0),
      );
      let normalized = "";
      const charItem: number[] = [];
      const itemRanges: [number, number][] = [];
      sorted.forEach((item, itemIndex) => {
        const start = normalized.length;
        const itemNormalized = normalizeForSearch(item.text);
        normalized += itemNormalized;
        for (let i = 0; i < itemNormalized.length; i += 1) charItem.push(itemIndex);
        itemRanges.push([start, normalized.length]);
      });
      lines.push({
        page,
        index,
        items: sorted,
        text: sorted.map((item) => item.text.trim()).filter(Boolean).join(" "),
        normalized,
        charItem,
        itemRanges,
      });
    });
  }
  return lines;
}

function rectForMatch(
  line: SourceLine,
  matchStart: number,
  matchEnd: number,
): SourceEvidence["rects"] {
  const rects: SourceEvidence["rects"] = [];
  line.items.forEach((item, itemIndex) => {
    if (!item.rect) return;
    const [start, end] = line.itemRanges[itemIndex];
    const overlapStart = Math.max(start, matchStart);
    const overlapEnd = Math.min(end, matchEnd);
    if (overlapEnd <= overlapStart || end <= start) return;
    // Estimate the matched slice inside the item proportionally; the item box
    // itself is real pdf.js geometry, only the sub-slice is approximate.
    const itemLength = end - start;
    const left = item.rect.left + item.rect.width * ((overlapStart - start) / itemLength);
    const width = item.rect.width * ((overlapEnd - overlapStart) / itemLength);
    rects.push({ left, top: item.rect.top, width, height: item.rect.height });
  });
  return rects;
}

function searchLines(
  lines: SourceLine[],
  needles: string[],
): { line: SourceLine; start: number; end: number; count: number } | null {
  let first: { line: SourceLine; start: number; end: number } | null = null;
  let count = 0;
  for (const needle of needles) {
    count = 0;
    first = null;
    for (const line of lines) {
      let from = 0;
      for (;;) {
        const at = line.normalized.indexOf(needle, from);
        if (at < 0) break;
        count += 1;
        if (!first) first = { line, start: at, end: at + needle.length };
        from = at + Math.max(needle.length, 1);
        if (count >= 50) break;
      }
      if (count >= 50) break;
    }
    if (first) return { ...first, count };
  }
  return null;
}

/**
 * Find where a field value appears in the source document.
 * `fieldKey` is the InvoiceData key (or `line:<i>:<key>`); generic code
 * fields and very short values are reported as such, never pinpointed.
 */
export function findFieldEvidence(
  items: SourceTextItem[] | null,
  fieldKey: string,
  value: string,
): SourceEvidence {
  if (!items) return { ...EMPTY_EVIDENCE, status: "no-source" };
  const trimmed = value.trim();
  if (!trimmed) return { ...EMPTY_EVIDENCE, status: "empty" };

  const lineKey = fieldKey.startsWith("line:") ? fieldKey.split(":")[2] : fieldKey;
  if (
    GENERIC_FIELD_KEYS.has(lineKey) ||
    ["unitCode", "quantity", "baseQuantity", "vatRate"].includes(lineKey) ||
    normalizeForSearch(trimmed).length < 3
  ) {
    return { ...EMPTY_EVIDENCE, status: "generic" };
  }

  const lines = groupSourceLines(items);
  const full = searchLines(lines, searchVariants(trimmed));
  if (full) {
    return {
      status: "found",
      page: full.line.page,
      rects: rectForMatch(full.line, full.start, full.end),
      snippet: full.line.text,
      lineIndex: full.line.index,
      matchCount: full.count,
      matchedText: trimmed,
    };
  }

  // Honest fallback: a distinctive prefix of a longer value (e.g. a company
  // name whose legal suffix was normalized during extraction).
  const words = trimmed.split(/\s+/).filter(Boolean);
  const partialCandidates: string[] = [];
  if (words.length >= 3) partialCandidates.push(words.slice(0, 2).join(" "));
  const longest = [...words].sort((a, b) => b.length - a.length)[0];
  if (longest && normalizeForSearch(longest).length >= 5 && longest !== trimmed) {
    partialCandidates.push(longest);
  }
  for (const candidate of partialCandidates) {
    const partial = searchLines(lines, searchVariants(candidate));
    if (partial) {
      return {
        status: "partial",
        page: partial.line.page,
        rects: rectForMatch(partial.line, partial.start, partial.end),
        snippet: partial.line.text,
        lineIndex: partial.line.index,
        matchCount: partial.count,
        matchedText: candidate,
      };
    }
  }

  return { ...EMPTY_EVIDENCE, status: "not-found" };
}

/** Synthesize line items for a text-only source (sample / readiness handoff). */
export function textSourceItems(text: string): SourceTextItem[] {
  return text
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ page: 1, text: line, rect: null }));
}
