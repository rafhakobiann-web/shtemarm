import { Profiler } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EnglishText, TranslationProvider } from "@/components/EnglishText";

vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@/lib/translate.functions", () => ({ translateEnglish: vi.fn() }));

afterEach(cleanup);

describe("translation rendering", () => {
  it("opens a word translation without re-rendering the passage text", () => {
    const renderPassage = vi.fn();
    render(
      <TranslationProvider>
        <Profiler id="passage" onRender={renderPassage}>
          <EnglishText text="sister" />
        </Profiler>
      </TranslationProvider>,
    );
    expect(renderPassage).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Թարգմանել sister" }));
    expect(screen.getByLabelText("Բառի թարգմանություն")).toBeVisible();
    expect(renderPassage).toHaveBeenCalledTimes(1);
  });

  it("keeps keyboard word lookup and escapes source markup", () => {
    const { container } = render(
      <TranslationProvider><EnglishText text={'<img src="x"> sister'} /></TranslationProvider>,
    );
    expect(container.querySelector("img")).toBeNull();
    const word = screen.getByRole("button", { name: "Թարգմանել sister" });
    fireEvent.keyDown(word, { key: "Enter" });
    expect(screen.getByLabelText("Բառի թարգմանություն")).toBeVisible();
  });
});
