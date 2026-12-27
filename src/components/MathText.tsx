import { Fragment, useEffect, useState, type ReactNode } from "react";

const KATEX_VERSION = "0.19.1";
const CSS_INTEGRITY = "sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG";
const JS_INTEGRITY = "sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE";

export type Katex = { renderToString: (tex: string, opts?: Record<string, unknown>) => string };
let loading: Promise<Katex | null> | null = null;
const current = () => typeof window === "undefined" ? null :
  (window as typeof window & { katex?: Katex }).katex ?? null;

export function loadKatex(): Promise<Katex | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  if (current()) return Promise.resolve(current());
  if (loading) return loading;
  loading = new Promise<Katex | null>((resolve) => {
    if (!document.querySelector('link[data-shtemarm-katex]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/katex@" + KATEX_VERSION + "/dist/katex.min.css";
      link.integrity = CSS_INTEGRITY;
      link.crossOrigin = "anonymous";
      link.dataset.shtemarmKatex = "true";
      document.head.appendChild(link);
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-shtemarm-katex]');
    const script = existing ?? document.createElement("script");
    const done = () => { const loaded = current(); if (!loaded) loading = null; resolve(loaded); };
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", () => {
      script.remove();
      document.querySelector("link[data-shtemarm-katex]")?.remove();
      loading = null;
      resolve(null);
    }, { once: true });
    if (existing && current()) { resolve(current()); return; }
    if (!existing) {
      script.src = "https://cdn.jsdelivr.net/npm/katex@" + KATEX_VERSION + "/dist/katex.min.js";
      script.crossOrigin = "anonymous";
      script.integrity = JS_INTEGRITY;
      script.async = true;
      script.dataset.shtemarmKatex = "true";
      document.head.appendChild(script);
    }
  });
  return loading;
}
export function useKatex(): Katex | null {
  const [katex, setKatex] = useState<Katex | null>(() => current());
  useEffect(() => { void loadKatex().then(setKatex); }, []);
  return katex;
}

type Piece = { text: string; math: boolean; display: boolean; open: string; close: string };
/** Supports inline/block TeX in $...$, $$...$$, \(...\), and \[...\]. */
export function splitMath(text: string): Piece[] {
  const delimiter = /(\\\[[\s\S]+?\\\]|\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;
  return text.split(delimiter).filter(Boolean).map((part) => {
    const display = (part.startsWith("$$") && part.endsWith("$$")) ||
      (part.startsWith("\\[") && part.endsWith("\\]"));
    const escaped = part.startsWith("\\");
    const inline = display || (part.startsWith("$") && part.endsWith("$")) ||
      (part.startsWith("\\(") && part.endsWith("\\)"));
    const open = display ? (escaped ? "\\[" : "$$") : (escaped ? "\\(" : "$");
    const close = display ? (escaped ? "\\]" : "$$") : (escaped ? "\\)" : "$");
    return { text: inline ? part.slice(open.length, -close.length) : part, math: inline, display, open, close };
  });
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const token = /(\*\*\*[\s\S]+?\*\*\*|\*\*[\s\S]+?\*\*|~~[^~\n]+?~~|\+\+[^+\n]+?\+\+|\*[^*\n]+?\*|_[^_\n]+?_|\\x60[^\\x60\n]+?\\x60|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g;
  const output: ReactNode[] = [];
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(token)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (start > last) output.push(text.slice(last, start));
    const key = keyPrefix + "-" + index++;
    if (value.startsWith("***") && value.endsWith("***")) output.push(<strong key={key}><em>{value.slice(3, -3)}</em></strong>);
    else if (value.startsWith("**") && value.endsWith("**")) output.push(<strong key={key}>{value.slice(2, -2)}</strong>);
    else if (value.startsWith("~~") && value.endsWith("~~")) output.push(<del key={key}>{value.slice(2, -2)}</del>);
    else if (value.startsWith("++") && value.endsWith("++")) output.push(<u key={key}>{value.slice(2, -2)}</u>);
    else if (value.startsWith("*") && value.endsWith("*")) output.push(<em key={key}>{value.slice(1, -1)}</em>);
    else if (value.startsWith("_") && value.endsWith("_")) output.push(<em key={key}>{value.slice(1, -1)}</em>);
    else if (value.charCodeAt(0) === 96) output.push(<code key={key} className="rounded bg-muted px-1 py-0.5 text-[0.92em]">{value.slice(1, -1)}</code>);
    else {
      const link = value.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      output.push(link ? <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{link[1]}</a> : value);
    }
    last = start + value.length;
  }
  if (last < text.length) output.push(text.slice(last));
  return output;
}

function renderMathAndInline(text: string, katex: Katex | null, display: boolean, keyPrefix: string): ReactNode[] {
  return splitMath(text).map((piece, index) => {
    const key = keyPrefix + "-piece-" + index;
    if (!piece.math) return <Fragment key={key}>{renderInlineMarkdown(piece.text, key)}</Fragment>;
    if (!katex) return <span key={key} className="whitespace-pre-wrap">{piece.open + piece.text + piece.close}</span>;
    try {
      const html = katex.renderToString(piece.text.slice(0, 2000), {
        displayMode: piece.display || display, throwOnError: false,
        trust: false, strict: "warn", output: "htmlAndMathml",
        maxExpand: 300, maxSize: 12,
      });
      return <span key={key} className={piece.display || display ? "math-display my-3 block overflow-x-auto py-2" : "math-inline align-baseline"} dangerouslySetInnerHTML={{ __html: html }} />;
    } catch {
      return <code key={key}>{piece.open + piece.text + piece.close}</code>;
    }
  });
}

function isBlockStart(line: string): boolean {
  return /^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+|\\x60{3})/.test(line);
}

function renderMarkdown(text: string, katex: Katex | null, display: boolean): ReactNode[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockIndex = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const key = "block-" + blockIndex++;
    if (/^\s{0,3}\\x60{3}/.test(line)) {
      const language = line.trim().slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s{0,3}\\x60{3}/.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      blocks.push(<pre key={key} className="my-2 max-w-full overflow-x-auto rounded-xl bg-muted p-3 text-xs"><code data-language={language || undefined}>{code.join("\n")}</code></pre>);
      continue;
    }
    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+)$/);
    if (heading) {
      blocks.push(<strong key={key} className="my-2 block text-base font-bold">{renderMathAndInline(heading[2], katex, display, key)}</strong>);
      i++;
      continue;
    }
    if (/^\s{0,3}>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s{0,3}>/.test(lines[i])) quote.push(lines[i++].replace(/^\s{0,3}>\s?/, ""));
      blocks.push(<blockquote key={key} className="my-2 border-l-2 border-primary/40 pl-3 text-muted-foreground">{quote.map((part,j)=><span key={j} className="block">{renderMathAndInline(part,katex,display,key+"-"+j)}</span>)}</blockquote>);
      continue;
    }
    const unordered = line.match(/^\s{0,3}([-*+])\s+(.+)$/);
    const ordered = line.match(/^\s{0,3}(\d+)[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const orderedList = !!ordered;
      const items: string[] = [];
      while (i < lines.length) {
        const match = orderedList ? lines[i].match(/^\s{0,3}\d+[.)]\s+(.+)$/) : lines[i].match(/^\s{0,3}[-*+]\s+(.+)$/);
        if (!match) break;
        items.push(match[1]);
        i++;
      }
      const Tag = orderedList ? "ol" : "ul";
      blocks.push(<Tag key={key} className={orderedList ? "my-2 list-decimal space-y-1 pl-6" : "my-2 list-disc space-y-1 pl-6"}>{items.map((item,j)=><li key={j}>{renderMathAndInline(item,katex,display,key+"-"+j)}</li>)}</Tag>);
      continue;
    }
    const paragraph: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) paragraph.push(lines[i++]);
    blocks.push(<p key={key} className="my-1 whitespace-pre-wrap">{paragraph.map((part,j)=><Fragment key={j}>{j > 0 && <br />}{renderMathAndInline(part,katex,display,key+"-"+j)}</Fragment>)}</p>);
  }
  return blocks;
}

export function RichText({ text, katex, display = false }: { text: string; katex: Katex | null; display?: boolean }) {
  return <>{renderMarkdown(text, katex, display)}</>;
}

export function enhanceMathText(text: string): string {
  return text.replace(/(\b[A-Za-z]\s*[²³⁴⁵]|√\([0-9a-zA-Z+\- ]+\)|(?<![0-9A-Za-z])\d+\/\d+(?![0-9A-Za-z]))/g, match => {
    if (match.startsWith("√(")) return "$\\sqrt{" + match.slice(2,-1) + "}$";
    if (match.includes("/")) {
      const [a,b]=match.split("/");
      return "$\\frac{" + a + "}{" + b + "}$";
    }
    const power = { "²":"2","³":"3","⁴":"4","⁵":"5" } as Record<string,string>;
    const head = match.trim().slice(0,-1), suffix = match.trim().slice(-1);
    return "$" + head + "^{" + power[suffix] + "}$";
  });
}

export function MathContent({ text }: { text: string }) {
  const katex=useKatex();
  const parts=splitMath(text);
  return <>{parts.map((piece,i) => piece.math
    ? <RichText key={i} text={piece.open + piece.text + piece.close} katex={katex}/>
    : <RichText key={i} text={enhanceMathText(piece.text)} katex={katex}/>)}</>;
}
