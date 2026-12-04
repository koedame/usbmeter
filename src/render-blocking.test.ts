/**
 * Pins the render-blocking module script (vite.config.ts).
 *
 * The page is built by src/main.ts when it runs, so painting before that makes it jump (a layout
 * shift score of 0.55 on a phone). Nothing in the markup shows when the attribute is lost, so the
 * build step that adds it is fixed here.
 */

import { describe, expect, it } from "vitest";
import { renderBlockingScript } from "../vite.config.ts";

function transform(html: string): string {
  const hook = renderBlockingScript().transformIndexHtml;
  if (typeof hook !== "object" || hook === null || !("handler" in hook)) throw new Error("no hook");
  return (hook.handler as (html: string) => string)(html);
}

describe("render-blocking module script", () => {
  it("the built page has a module script, the script blocks the first paint", () => {
    const built = `<head><script type="module" crossorigin src="/assets/index-AbC123.js"></script></head>`;
    expect(transform(built)).toBe(
      `<head><script type="module" crossorigin src="/assets/index-AbC123.js" blocking="render"></script></head>`,
    );
  });

  it("the built page has no module script, the build fails instead of shipping a page that jumps", () => {
    expect(() => transform("<head></head>")).toThrow(/no module script/);
  });
});
