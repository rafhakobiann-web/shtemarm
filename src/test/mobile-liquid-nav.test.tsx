import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { MOBILE_TAB_TARGETS, MobileNav, getMobileNavIndex } from "@/components/MobileNav";
import { STUDY_TOOL_LINKS } from "@/lib/study-tool-links";

const mockLocation = vi.hoisted(() => ({pathname: "/", hash: ""}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  const React = await import("react");
  return {
    ...actual,
    useLocation: () => mockLocation,
    Link: ({to, hash, ...props}: {to: string; hash?: string; [key: string]: unknown}) =>
      React.createElement("a", {...props, href: to + (hash ? "#" + hash : "")}),
  };
});
vi.mock("@/lib/lang", () => ({
  useTx: () => (value: string) => value,
  useLang: () => "hy",
}));

afterEach(() => {
  mockLocation.pathname = "/";
  mockLocation.hash = "";
  vi.restoreAllMocks();
});

describe("Quiet mobile navigation", () => {
  it("maps five primary destinations to registered routes", () => {
    expect(MOBILE_TAB_TARGETS).toHaveLength(5);
    expect(MOBILE_TAB_TARGETS.map(tab => tab.id)).toEqual(["home", "subjects", "tests", "review", "tools"]);
    const routes = {
      "/dashboard": "src/routes/dashboard.tsx",
      "/explore": "src/routes/explore.tsx",
      "/study-tools": "src/routes/study-tools.tsx",
      "/mistakes": "src/routes/mistakes.tsx",
    } as const;
    for (const tab of MOBILE_TAB_TARGETS) {
      const routeFile = routes[tab.to];
      expect(readFileSync(routeFile, "utf8")).toContain('createFileRoute("' + tab.to + '")');
    }
    expect(readFileSync("src/components/ExplorePage.tsx", "utf8")).toContain('id="exams"');
    expect(readFileSync("src/routes/dashboard.tsx", "utf8")).toContain('id="subjects"');
  });

  it("keeps study destinations on predictable tabs and profile accessible from the menu", () => {
    const scenarios: Array<[string,string,number]> = [
      ["/dashboard","",0],["/dashboard","subjects",0],["/","",0],
      ["/explore","",1],["/explore","#exams",2],["/explore","subjects",1],
      ["/book/61","",1],["/study/61/1","",1],["/math/books","",1],
      ["/subject/physics","",1],["/exam/english","",2],["/math","",2],
      ["/biology","",2],["/study-tools","",4],["/mini-games","",4],
      ["/flashcards","",4],["/calc","",4],["/chat","",-1],["/study-plan","",4],
      ["/profile","",-1],["/achievements","",4],["/learning-insights","",-1],
      ["/english-grammar","",4],["/english-tests","",4],["/math-videos","",4],
      ["/study-library","",4],["/solutions","",4],
      ["/formulas","",4],["/search","",4],["/learn","",4],["/math/play","",4],
      ["/assessment-builder","",4],["/vocabulary","",4],["/mistakes","",3],
      ["/math-handbook","",4],["/math-review","",4],["/study-preferences","",4],
      ["/about","",-1],["/download","",-1],["/changelog","",-1],
      ["/practice-history","",-1],["/onboarding","",-1],["/admin/explanations","",-1],["/admin/feedback","",-1],
      ["/biology/original","",1],["/physics/original","",1],["/physics/books","",1],["/history-book","",1],
      ["/feedback","",-1],["/support","",-1],["/auth","",-1],["/unknown-route","",-1],
    ];
    for (const [path,hash,index] of scenarios)
      expect(getMobileNavIndex(path,hash), path + "#" + hash).toBe(index);
    // /mistakes has its own Review tab, so it is the only tool link not in the Tools tab.
    for (const tool of STUDY_TOOL_LINKS.filter((item) => item.to !== "/mistakes"))
      expect(getMobileNavIndex(tool.to), tool.to).toBe(4);
  });

  it("renders five accessible, keyboard-reachable links", () => {
    mockLocation.pathname = "/study-tools";
    const view = render(<MobileNav/>);
    const nav = screen.getByRole("navigation", {name:"Արագ նավարկում"});
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(links.map(link => link.getAttribute("href"))).toEqual([
      "/dashboard", "/explore", "/explore#exams", "/mistakes", "/study-tools",
    ]);
    expect(within(nav).getByRole("link", {name:"Գործիքներ"})).toHaveAttribute("aria-current", "page");
    expect(nav.className).toContain("sht-quiet-mobile-nav");
    expect(nav.className).not.toContain("mobile-liquid-dock");
    view.unmount();
  });

  it("keeps the mobile dock visible during question sessions so leaving can be confirmed", () => {
    mockLocation.pathname = "/study/61/1";
    const view = render(<MobileNav/>);
    expect(view.container.querySelector(".sht-quiet-mobile-nav")).not.toHaveAttribute("hidden");
    view.unmount();
  });

  it("uses an opaque bar without liquid-glass styling", () => {
    const css = readFileSync("src/quiet-learning-2026.css", "utf8");
    const source = readFileSync("src/components/MobileNav.tsx", "utf8");
    expect(css).toContain(".site-mobile-nav.sht-quiet-mobile-nav");
    expect(css).toContain("backdrop-filter: none");
    expect(source).not.toContain("mobile-liquid");
    expect(source).toContain("focus-visible:outline-2");
  });
});
