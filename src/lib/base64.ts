export type Base64Variant = "standard" | "url-safe";

export function encodeBase64(text: string, variant: Base64Variant = "standard"): string {
  const encoded = Buffer.from(text, "utf8").toString("base64");
  return variant === "url-safe" ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : encoded;
}

export type DecodeResult =
  | { ok: true; kind: "text"; text: string; variant: Base64Variant; byteLength: number; mimeType?: string }
  | { ok: true; kind: "binary"; hex: string; variant: Base64Variant; byteLength: number; mimeType?: string }
  | { ok: false; error: string };

const DATA_URI = /^data:([^;,]*)(?:;[^,]*)?;base64,/i;

/**
 * Strictly decodes standard or URL-safe Base64. Whitespace, missing padding and a
 * `data:…;base64,` prefix are tolerated; anything else that isn't Base64 is rejected
 * (Node's `Buffer.from(…, "base64")` silently skips bad characters, so it can't be the validator).
 */
export function decodeBase64(input: string): DecodeResult {
  let value = input.trim();
  const dataUri = value.match(DATA_URI);
  const mimeType = dataUri?.[1] || undefined;
  if (dataUri) value = value.slice(dataUri[0].length);
  value = value.replace(/\s+/g, "");

  if (value.length === 0) return { ok: false, error: "Nothing to decode" };

  const variant: Base64Variant = /[-_]/.test(value) ? "url-safe" : "standard";
  if (variant === "url-safe" && /[+/]/.test(value)) {
    return { ok: false, error: "Mixes standard (+ /) and URL-safe (- _) characters" };
  }

  const standard = value.replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(standard)) return { ok: false, error: "Contains characters that aren't Base64" };

  const unpadded = standard.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) return { ok: false, error: "Length isn't valid for Base64" };
  if (standard.length !== unpadded.length && standard.length % 4 !== 0) {
    return { ok: false, error: "Padding is in the wrong place" };
  }

  const bytes = Buffer.from(unpadded, "base64");
  const text = decodeUtf8(bytes);
  if (text !== undefined && isPrintable(text)) {
    return { ok: true, kind: "text", text, variant, byteLength: bytes.length, mimeType };
  }
  return { ok: true, kind: "binary", hex: bytes.toString("hex"), variant, byteLength: bytes.length, mimeType };
}

function decodeUtf8(bytes: Buffer): string | undefined {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

/** Valid UTF-8 can still be junk (e.g. control bytes); treat that as binary. */
function isPrintable(text: string): boolean {
  // eslint-disable-next-line no-control-regex
  return !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text);
}

/** Heuristic for ordering results: does this input look like something meant to be decoded? */
export function looksLikeBase64(input: string): boolean {
  const value = input.trim();
  if (DATA_URI.test(value)) return true;
  if (value.length < 4 || /[ \t]/.test(value)) return false;
  const result = decodeBase64(value);
  return result.ok && result.kind === "text";
}

export function formatBytes(count: number): string {
  if (count < 1024) return `${count} byte${count === 1 ? "" : "s"}`;
  if (count < 1024 * 1024) return `${(count / 1024).toFixed(1)} KB`;
  return `${(count / 1024 / 1024).toFixed(1)} MB`;
}

/** First bytes of a hex string as `de ad be ef …` rows for a readable preview. */
export function hexPreview(hex: string, maxBytes = 256): string {
  const pairs = hex.slice(0, maxBytes * 2).match(/../g) ?? [];
  const rows: string[] = [];
  for (let i = 0; i < pairs.length; i += 16) rows.push(pairs.slice(i, i + 16).join(" "));
  return rows.join("\n") + (hex.length > maxBytes * 2 ? "\n…" : "");
}
