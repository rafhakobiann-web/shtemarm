import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", async () => {
  const React = await import("react");
  return {
    createFileRoute: () => (options: unknown) => options,
    useLocation: () => ({ pathname: "/explore", hash: "" }),
    Link: ({
      to,
      hash,
      children,
      ...rest
    }: {
      to: string;
      hash?: string;
      children: ReactNode;
      search?: unknown;
      params?: unknown;
      [key: string]: unknown;
    }) => {
      const { search: _search, params: _params, ...attrs } = rest;
      return React.createElement("a", { ...attrs, href: to + (hash ? "#" + hash : "") }, children);
    },
  };
});
vi.mock("@/lib/lang", () => ({ useLang: () => "en", useTx: () => (s: string) => s }));
import { EXPLORE_SUBJECTS, ExplorePage } from "@/components/ExplorePage";
import {
  EXPLORE_PRIMARY_TOOL_PATHS,
  STUDY_TOOL_GROUPS,
  STUDY_TOOL_LINKS,
} from "@/lib/study-tool-links";
import { MOBILE_TAB_TARGETS, getMobileNavIndex } from "@/components/MobileNav";

describe("exploration-first information architecture", () => {
  it("has nine distinct, localized subjects with clear existing destinations", () => {
    expect(EXPLORE_SUBJECTS).toHaveLength(9);
    expect(new Set(EXPLORE_SUBJECTS.map((item) => item.id)).size).toBe(9);
    for (const subject of EXPLORE_SUBJECTS) {
      for (const locale of ["hy", "en", "ru"] as const) {
        expect(subject.title[locale].length, subject.id).toBeGreaterThan(1);
        expect(subject.detail[locale].length, subject.id).toBeGreaterThan(8);
      }
    }
    const code = readFileSync("src/components/ExplorePage.tsx", "utf8");
    expect(code).toContain('to="/dashboard" search={{subject:item.id}}');
    expect(code).toContain('to="/subject/$subject" params={{subject:item.id}}');
  });

  it("uses one canonical list for every tool and links each label to its own route", () => {
    expect(STUDY_TOOL_GROUPS.length).toBe(3);
    expect(STUDY_TOOL_LINKS.length).toBeGreaterThanOrEqual(18);
    const destinations = STUDY_TOOL_LINKS.map((item) => item.to);
    expect(new Set(destinations).size).toBe(destinations.length);
    render(<ExplorePage />);
    expect(EXPLORE_PRIMARY_TOOL_PATHS).toHaveLength(6);
    for (const path of EXPLORE_PRIMARY_TOOL_PATHS) {
      const item = STUDY_TOOL_LINKS.find((candidate) => candidate.to === path);
      expect(item, path).toBeDefined();
      expect(screen.getByRole("link", { name: new RegExp(item!.title.en) })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: /Browse all tools/ })).toHaveAttribute(
      "href",
      "/study-tools",
    );
    const directory = readFileSync("src/routes/study-tools.tsx", "utf8");
    expect(directory).toContain("STUDY_TOOL_GROUPS.map");
    expect(directory).not.toContain("<StudyTools />");
  });

  it("lets students search directly for a subject", () => {
    render(<ExplorePage />);
    expect(
      screen.getByRole("heading", { name: "Find a subject, exam, or tool" }),
    ).toBeInTheDocument();
    const input = screen.getByRole("searchbox", { name: "Search subjects and tools" });
    fireEvent.change(input, { target: { value: "biology" } });
    expect(screen.getByRole("heading", { name: "Biology" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Mathematics" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Practice exams" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Biology/ }).length).toBeGreaterThan(0);
  });

  it("keeps search when switching tabs and supports Escape to clear", () => {
    render(<ExplorePage />);
    const input = screen.getByRole("searchbox", { name: "Search subjects and tools" });
    fireEvent.change(input, { target: { value: "biology" } });
    fireEvent.click(screen.getByRole("button", { name: "Exams" }));
    expect(input).toHaveValue("biology");
    expect(screen.getByRole("heading", { name: "Practice exams" })).toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveValue("");
  });

  it("finds tools without forcing students to browse every category", () => {
    render(<ExplorePage />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Study plan" } });
    expect(screen.getByRole("heading", { name: "Essential study tools" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Study plan/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Choose a subject" })).not.toBeInTheDocument();
  });

  it("shows a useful empty result and reset instead of a blank page", () => {
    render(<ExplorePage />);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "this subject does not exist" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("No matches found");
    fireEvent.click(screen.getByRole("button", { name: "Show all" }));
    expect(screen.getByRole("heading", { name: "Mathematics" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Practice exams" })).toBeInTheDocument();
  });

  it("separates subject, exam, and tool discovery", () => {
    render(<ExplorePage />);
    fireEvent.click(screen.getByRole("button", { name: "Exams" }));
    expect(screen.getByRole("heading", { name: "Practice exams" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Choose a subject" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tools" }));
    expect(screen.getByRole("heading", { name: "Essential study tools" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Practice exams" })).not.toBeInTheDocument();
    for (const item of STUDY_TOOL_LINKS) {
      expect(screen.getByRole("link", { name: item.title.en })).toBeInTheDocument();
    }
  });

  it("has a consistent four-tab navigation and keeps personal routes off the main tabs", () => {
    expect(MOBILE_TAB_TARGETS.map((tab) => tab.id)).toEqual(["home", "subjects", "tests", "review", "tools"]);
    expect(MOBILE_TAB_TARGETS[1].to).toBe("/explore");
    expect(MOBILE_TAB_TARGETS[2].hash).toBe("exams");
    expect(getMobileNavIndex("/explore")).toBe(1);
    expect(getMobileNavIndex("/explore", "#exams")).toBe(2);
    expect(getMobileNavIndex("/profile")).toBe(-1);
    const root = readFileSync("src/routes/__root.tsx", "utf8");
    expect(root).not.toMatch(/PUBLIC_PATHS = new Set\(\[[^\]]*"\/explore"/);
    expect(root).toMatch(
      /PUBLIC_PATHS = new Set\(\[[^\]]*"\/changelog"[^\]]*"\/feedback"[^\]]*"\/support"/,
    );
    expect(root).toContain("setLearningUserId(data.session?.user.id ?? null)");
    expect(root).toContain("setLearningUserId(session?.user.id ?? null)");
    expect(root).toContain('<Fragment key={userId || "signed-out"}>');
    expect(root).not.toMatch(/PUBLIC_PATHS = new Set\(\[[^\]]*"\/profile"/);
    expect(root).toMatch(/status\s*===\s*"signed-out"\s*&&\s*!isPublic\s*&&\s*!isGuestTrial/);
    const dashboard = readFileSync("src/routes/dashboard.tsx", "utf8");
    expect(dashboard).toContain("sht-home-subject-grid");
    expect(dashboard).not.toContain("LIBRARY_FILTERS");
  });
});
