export const COMMUNITY_SOBRE_MAX = 8000;

const ALLOWED_TAGS = new Set(["p", "br", "div", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "h2", "h3"]);

export function looksLikeCommunityAboutHtml(value) {
  return /<\/?[a-z][\s\S]*>/i.test(String(value ?? ""));
}

export function communityAboutPlainText(html) {
  return String(html ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h2|h3)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function isCommunityAboutEmpty(html) {
  return !communityAboutPlainText(html);
}

export function sanitizeCommunityAboutHtml(html) {
  const raw = String(html ?? "");
  if (!raw.trim()) return "";
  const cleaned = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (match, tag) => {
      const name = String(tag).toLowerCase();
      if (!ALLOWED_TAGS.has(name)) return "";
      const closing = match.startsWith("</");
      if (name === "br") return closing ? "" : "<br>";
      return closing ? `</${name}>` : `<${name}>`;
    });
  const trimmed = cleaned.replace(/^(<br>|\s)+|(<br>|\s)+$/g, "").trim();
  return trimmed.length > COMMUNITY_SOBRE_MAX ? trimmed.slice(0, COMMUNITY_SOBRE_MAX) : trimmed;
}
