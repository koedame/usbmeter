/**
 * The page, llms.txt and index.md each say how to add the analysis skill. These tests keep
 * what they say the same, and true of this repository.
 */

import { describe, expect, it } from "vitest";
import page from "../index.html?raw";
import markdown from "../public/index.md?raw";
import skill from "../skills/usbmeter-analysis/SKILL.md?raw";
import config from "../vite.config.ts?raw";

const COMMAND = "npx skills add koedame/usbmeter";
const SKILL_URL = "https://github.com/koedame/usbmeter/blob/main/skills/usbmeter-analysis/SKILL.md";

describe("the way to the analysis skill", () => {
  it("when a reader looks on the page, in index.md or in llms.txt, each gives the same command and the same SKILL.md", () => {
    // llms.txt is written by vite.config.ts, where a backtick is escaped
    for (const [name, text] of Object.entries({ page, markdown, config })) {
      expect(text, name).toContain(COMMAND);
      expect(text, name).toContain(SKILL_URL);
    }
    expect(skill).toMatch(/^---\nname: usbmeter-analysis\n/);
  });

  it("when a reader opens the page, the top bar has a link to the section that holds the command", () => {
    expect(page).toContain('href="#ai-skill"');
    expect(page).toContain('id="ai-skill"');
  });
});
