import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering; a route's existence
// must not depend on auth, network availability or stylesheet hydration.
describe("App routing", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  const paths = [
    "/", "/auth", "/dashboard", "/learn", "/chat", "/mistakes",
    "/study-library", "/search", "/learning-insights",
    "/practice-history", "/study-preferences", "/explore",
    "/profile", "/study-tools", "/about", "/achievements", "/admin/explanations",
    "/admin/feedback", "/assessment-builder", "/biology", "/biology/original",
    "/book/33", "/calc", "/changelog", "/download", "/english-grammar",
    "/english-tests", "/exam/math", "/feedback", "/flashcards", "/formulas",
    "/history", "/history-book", "/level-test/a1", "/math", "/math/books",
    "/math/play", "/math-handbook", "/math-review", "/math-videos", "/mini-games",
    "/mistakes", "/onboarding", "/physics/books", "/physics/original",
    "/physics/scan-practice", "/practice-history", "/solutions", "/science-formulas",
    "/study/33/1", "/study-plan", "/subject/math", "/support", "/test/33",
    "/vocabulary", "/mcp", "/sitemap.xml", "/.well-known/oauth-protected-resource",
    "/api/public-auth-config", "/.lovable/oauth/consent",
  ];

  it.each(paths)("resolves %s to its actual route rather than the root/404", (path) => {
    const matches = router.matchRoutes(path);
    expect(matches.length).toBeGreaterThan(1);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.pathname.replace(/\/+$/, "") || "/").toBe(path);
  });

  it("keeps the root layout and its nested child route", () => {
    const matches = router.matchRoutes("/chat");
    expect(matches[0]?.routeId).toBe(rootRouteId);
    expect(matches.at(-1)?.routeId).toBe("/chat");
  });
});
