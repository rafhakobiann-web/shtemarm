import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichText } from "@/components/MathText";

const render = (text: string) => renderToStaticMarkup(createElement(RichText, { text, katex: null }));

describe("AI tutor rich text", () => {
  it("renders bold, italic, combined emphasis, strike-through, underline and inline code", () => {
    const html = render("**bold** *italic* ***both*** ~~removed~~ ++underlined++ \x60code()\x60");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<strong><em>both</em></strong>");
    expect(html).toContain("<del>removed</del>");
    expect(html).toContain("<u>underlined</u>");
    expect(html).toContain("<code");
    expect(html).toContain("code()");
    expect(html).not.toContain("**bold**");
    expect(html).not.toContain("~~removed~~");
  });

  it("renders headings, ordered and unordered lists, paragraphs and block quotes", () => {
    const html = render("# Solution\n\n1. First step\n2. **Second step**\n\n- One item\n- Two item\n\n> Remember this");
    expect(html).toContain("<strong");
    expect(html).toContain("<ol");
    expect(html).toContain("<ul");
    expect(html).toContain("<li>");
    expect(html).toContain("<blockquote");
    expect(html).toContain("<strong>Second step</strong>");
  });

  it("keeps fenced code literal and does not interpret raw HTML", () => {
    const html = render("Before\n\n\x60\x60\x60python\nprint('**literal**')\n\x60\x60\x60\n\n<img src=x onerror=alert(1)>");
    expect(html).toContain("<pre");
    expect(html).toContain("**literal**");
    expect(html).toContain("&lt;img");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("onerror=");
  });

  it("allows only HTTPS/HTTP links and preserves unsupported link syntax as text", () => {
    const html = render("[Open resource](https://example.com/page) [unsafe](javascript:alert(1))");
    expect(html).toContain('href="https://example.com/page"');
    expect(html).toContain("rel=\"noopener noreferrer\"");
    expect(html).toContain("[unsafe](javascript:alert(1))");
    expect(html).not.toContain('href="javascript:');
  });

  it("preserves TeX delimiters when KaTeX has not loaded", () => {
    const html = render("Inline $x^2$ and display:\n\n$$a+b=c$$");
    expect(html).toContain("$x^2$");
    expect(html).toContain("$$a+b=c$$");
  });
});
