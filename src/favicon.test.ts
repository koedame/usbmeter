/**
 * Pins the site icons (`index.html` and `public/`).
 *
 * Google Search reads the page's icon in BMP, GIF, ICO, PNG, JPEG, PPM or TIFF, never SVG, and feed
 * readers fetch `/favicon.ico` without reading the page. The tab shows the SVG either way, so a
 * missing PNG or ICO changes nothing you can see; the files and the links are fixed here.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

const read = (name: string) =>
  new Uint8Array(readFileSync(new URL(`../public/${name}`, import.meta.url)));

/** Width and height in the IHDR chunk of a PNG */
function pngSize(bytes: Uint8Array): [number, number] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(Array.from(bytes.slice(0, 8)), "not a PNG").toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  return [view.getUint32(16), view.getUint32(20)];
}

/** The sizes of the images an ICO holds (0 in the header means 256) */
function icoSizes(bytes: Uint8Array): number[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect([view.getUint16(0, true), view.getUint16(2, true)], "not an ICO").toEqual([0, 1]);
  const count = view.getUint16(4, true);
  return Array.from({ length: count }, (_, i) => bytes[6 + i * 16] || 256).sort((a, b) => a - b);
}

describe("site icons", () => {
  it("the page names a PNG icon, the file is a 48 px or larger square PNG", () => {
    expect(html).toMatch(
      /<link rel="icon" href="\/icon-192\.png" type="image\/png" sizes="192x192"/,
    );
    expect(pngSize(read("icon-192.png"))).toEqual([192, 192]);
  });

  it("the page names an Apple touch icon, the file is a 180 px square PNG", () => {
    expect(html).toMatch(/<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
    expect(pngSize(read("apple-touch-icon.png"))).toEqual([180, 180]);
  });

  it("the page names the SVG icon, the browser tab keeps its icon", () => {
    expect(html).toMatch(/<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml"/);
  });

  it("a reader asks for /favicon.ico, the file holds 16, 32 and 48 px images", () => {
    expect(icoSizes(read("favicon.ico"))).toEqual([16, 32, 48]);
  });
});
