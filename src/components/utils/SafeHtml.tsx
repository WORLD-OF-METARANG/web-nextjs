import React from "react";
import { sanitizeHtml } from "./sanitizeHtml";

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr",
]);

const ALLOWED_HTML_TAGS = new Set([
  "a", "abbr", "b", "blockquote", "br", "caption", "code", "col", "colgroup",
  "dd", "del", "details", "div", "dl", "dt", "em", "figcaption", "figure",
  "h1", "h2", "h3", "h4", "h5", "h6", "hr", "i", "img", "ins", "kbd",
  "li", "mark", "ol", "p", "pre", "q", "s", "small", "span", "strong",
  "sub", "summary", "sup", "table", "tbody", "td", "tfoot", "th", "thead",
  "time", "tr", "u", "ul", "wbr",
]);

const ALLOWED_SVG_TAGS = new Set([
  "svg", "g", "path", "circle", "ellipse", "rect", "line", "polygon",
  "polyline", "defs", "lineargradient", "radialgradient", "stop", "clippath", "mask", "title",
]);

const SVG_TAG_CASE_MAP: Record<string, string> = {
  lineargradient: "linearGradient",
  radialgradient: "radialGradient",
  clippath: "clipPath",
};

const ATTR_REACT_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  colspan: "colSpan",
  rowspan: "rowSpan",
  tabindex: "tabIndex",
  referrerpolicy: "referrerPolicy",
  crossorigin: "crossOrigin",
  viewbox: "viewBox",
  preserveaspectratio: "preserveAspectRatio",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-opacity": "strokeOpacity",
  "fill-rule": "fillRule",
  "fill-opacity": "fillOpacity",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "gradientunits": "gradientUnits",
  "gradienttransform": "gradientTransform",
  "xlink:href": "xlinkHref",
  xmlns: "xmlns",
};

const SAFE_HTML_ATTRS = new Set([
  "href", "src", "alt", "title", "target", "rel", "class", "id", "dir", "lang",
  "width", "height", "colspan", "rowspan", "referrerpolicy", "loading", "decoding", "aria-label", "role",
]);

const SAFE_SVG_ATTRS = new Set([
  "xmlns", "width", "height", "viewbox", "fill", "stroke", "stroke-width",
  "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "stroke-dashoffset",
  "stroke-miterlimit", "stroke-opacity", "fill-rule", "fill-opacity", "clip-rule",
  "clip-path", "d", "cx", "cy", "r", "rx", "ry", "x", "y", "x1", "y1", "x2", "y2",
  "points", "transform", "opacity", "id", "class", "offset", "stop-color", "stop-opacity",
  "gradientunits", "gradienttransform", "preserveaspectratio", "aria-hidden", "role",
]);

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, "\u00A0")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    });
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("#") || trimmed.startsWith("?")) return true;
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  );
}

function parseAttributes(attrText: string, allowSvg: boolean): Record<string, string | boolean> {
  const props: Record<string, string | boolean> = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const allowed = allowSvg ? SAFE_SVG_ATTRS : SAFE_HTML_ATTRS;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(attrText)) !== null) {
    const rawName = match[1].toLowerCase();
    if (rawName.startsWith("on") || rawName === "style") continue;
    if (!allowed.has(rawName)) continue;

    const rawVal = match[2] ?? match[3] ?? match[4] ?? "";
    const decoded = decodeEntities(rawVal);

    if (rawName === "href" || rawName === "src") {
      if (!isSafeUrl(decoded)) continue;
    }

    const reactName = ATTR_REACT_MAP[rawName] || rawName;
    props[reactName] = decoded;
  }

  if (props.target === "_blank") {
    props.rel = "noopener noreferrer";
  }
  return props;
}

interface ParsedNode {
  tag: string;
  props: Record<string, unknown>;
  children: Array<ParsedNode | string>;
}

function stripDangerousContainers(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(script|style|iframe|object|embed|foreignobject|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|foreignobject)\b[^>]*\/?>/gi, "");
}

export function renderSafeHtmlNodes(rawHtml: string | null | undefined, allowSvg = false): React.ReactNode[] {
  if (!rawHtml || typeof rawHtml !== "string") return [];

  const cleaned = allowSvg ? stripDangerousContainers(rawHtml) : sanitizeHtml(rawHtml).html;
  const allowedTags = allowSvg ? ALLOWED_SVG_TAGS : ALLOWED_HTML_TAGS;

  const root: ParsedNode = { tag: "__root__", props: {}, children: [] };
  const stack: ParsedNode[] = [root];
  const tokenRegex = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>|([^<]+)/g;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const [, closingSlash, rawTagName, rawAttrs, textChunk] = match;
    if (textChunk !== undefined) {
      const decoded = decodeEntities(textChunk);
      if (decoded) {
        stack[stack.length - 1].children.push(decoded);
      }
      continue;
    }

    const lowerTag = rawTagName.toLowerCase();
    if (!allowedTags.has(lowerTag)) continue;

    if (closingSlash) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tag.toLowerCase() === lowerTag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const selfClosing = /\/\s*$/.test(rawAttrs) || VOID_TAGS.has(lowerTag);
    const cleanedAttrs = rawAttrs.replace(/\/\s*$/, "");
    const resolvedTag = allowSvg ? (SVG_TAG_CASE_MAP[lowerTag] || lowerTag) : lowerTag;
    const node: ParsedNode = {
      tag: resolvedTag,
      props: parseAttributes(cleanedAttrs, allowSvg),
      children: [],
    };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) {
      stack.push(node);
    }
  }

  let keyCounter = 0;
  function toReact(node: ParsedNode | string): React.ReactNode {
    if (typeof node === "string") return node;
    const key = `sh-${keyCounter++}`;
    if (VOID_TAGS.has(node.tag.toLowerCase())) {
      return React.createElement(node.tag, { ...node.props, key });
    }
    const children = node.children.map(toReact);
    return React.createElement(node.tag, { ...node.props, key }, ...children);
  }

  return root.children.map(toReact);
}

interface SafeHtmlProps extends React.HTMLAttributes<HTMLElement> {
  html: string | null | undefined;
  as?: "div" | "span" | "p" | "article" | "section";
  allowSvg?: boolean;
}

export function SafeHtml({
  html,
  as = "div",
  allowSvg = false,
  ...rest
}: SafeHtmlProps) {
  const nodes = renderSafeHtmlNodes(html, allowSvg);
  return React.createElement(as, rest, ...nodes);
}

export default SafeHtml;
