# Contributing

Issues and pull requests are welcome. The most useful reports are:

- **A meter that is missing from the Bluetooth list.** Connect it through
  **Show all Bluetooth devices** and tell us the name the status line shows.
- **A meter that connects but shows nothing or wrong values.** Its name and model, and if you
  can, a few frames captured from it (hex) with what its screen showed at that moment.

By contributing you agree that your contribution is licensed under the
[MIT License](LICENSE) of this repository.

## Run it locally

You need Node 22.18 or later and pnpm.

```
pnpm install
pnpm dev          # dev server on http://localhost:5173
pnpm check        # lint, typecheck, tests, build (the `check` job of CI)
```

Web Bluetooth needs a secure context; `localhost` counts as one. Keep the dev server on `localhost`: do not
start it with `--host` or set `server.host`, because the dev server is not meant to be reachable from the network.

## Checking a change without a meter

```
pnpm exec playwright install chromium   # once
pnpm build && pnpm screenshot           # writes screenshots/
```

`pnpm screenshot` serves the build with the production headers and drives it in a real browser,
on a desktop, a laptop and a phone-sized window, in both colour schemes. It runs the demo and a
**fake Bluetooth meter** that replays real J7-C frames (and AC and DC sample packets) in 20-byte
notifications, then checks the numbers on screen, the status line, the CSV, the cursor tooltip,
that every plot is painted and that the dashboard fits the window. It runs **Export for AI** on
every screen, unpacks the ZIP the browser downloaded and checks the README and the CSV in it,
and does the same for the Claude skill. It opens every translation in a browser set to that
language, on the smallest dashboard window and on a phone, and checks that each text on the page
is the translated one, that nothing sticks out or is cut off, and that the page changes its
language without losing the recording. Last, it gives Chromium an
emulated Bluetooth adapter with meters and unrelated gadgets around it and reads which of them
the real device picker lists. Any console error or CSP violation fails the run. It is the
closest thing to a hardware test that does not need a meter, so look at the pictures after a
change to the page.
CI runs the same check in its `browser` job on every pull request and keeps the pictures of a
failed run for a week.

Layout and rendering are checked there; logic is covered by unit tests next to the code
(`src/*.test.ts`). Test names read "when ..., ...", so the list of names doubles as the spec.

## Where things are

```
index.html                 page (top bar, dashboard, about), with its English text
src/locales/               every text of the page, one file per language; en.ts is the source
src/i18n.ts                picks the language and puts its text into the page
src/protocol.ts            frame format: parse, checksum, stream reassembly, encoder
src/bluetooth.ts           Web Bluetooth: narrow the device list, pick a meter, subscribe to notifications
src/demo.ts                pretend meter for the demo button
src/history.ts             recorded samples and CSV
src/summary.ts             what a recording adds up to: ranges, totals, pauses
src/export.ts              "Export for AI": the README of the export, its ZIP, the skill download
src/zip.ts                 ZIP writer (files stored as they are)
skills/usbmeter-analysis/  the analysis guide: a Claude skill, and part of every export's README
src/metrics.ts             the measured quantities and the panels they are grouped into
src/chart.ts               one canvas plot: axis scaling, thinning of long recordings, drawing
src/dashboard.ts           the panels, their readouts and ranges, the shared cursor and tooltip
src/main.ts                wires the page together
scripts/screenshot.mjs     the browser run described above
cli/                       the command-line recorder (Rust, see below)
testdata/protocol.json     frames and the values they must read as, for both parsers
```

To teach the device list a new meter, add the start of its Bluetooth name to
`METER_NAME_PREFIXES` in `src/bluetooth.ts` and to `NAME_PREFIXES` in `cli/src/meter.rs`, and
add a name that starts with it to `names` in `testdata/protocol.json`, which the tests of both
read.

To add a purpose to **Export for AI**, add it to `PURPOSES` in `src/export.ts`, name it in
`src/locales` (`purpose.<id>`) and write a section under its English name in
`skills/usbmeter-analysis/SKILL.md`; a test keeps the names and the sections in step.

## The command-line recorder

`cli/` is the recorder as a program (`usbmeter scan`, `usbmeter record`), written in Rust with
[btleplug](https://github.com/deviceplug/btleplug). You need a stable Rust toolchain
(`cli/rust-toolchain.toml` names it) and, on Linux, `libdbus-1-dev` and `pkg-config`.

```
cd cli
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
```

The parser exists twice, in `src/protocol.ts` and `cli/src/protocol.rs`. Both are tested against
`testdata/protocol.json`: recorded frames with the values they must read as, the CSV columns,
the way a stream of notifications is cut into reports, and which Bluetooth names are meters.
**Change a value or a rule in one parser and the tests of the other fail** until it agrees, so
add a new frame to the file first and make both parsers read it. The CSV header is checked
against `CSV_HEADER` in `src/history.ts`, so the recorder's file and the page's stay the same.

The recorder makes no network connections, and `cli/deny.toml` bans the usual HTTP and TLS
crates. A dependency under a license that `cli/about.toml` does not accept fails the `cli`
workflow, which also packs the license texts with each binary.

## Texts and translations

Every text the page shows is a message in `src/locales/en.ts`. The other files in that folder
are translations with the same keys; the type checker stops a build in which one lacks a key.

- **To change or add a text**, edit `en.ts` and every translation. Text that is in `index.html`
  from the start is written there too, in English, on an element that names its message
  (`data-i18n`); `src/page.test.ts` fails when the two differ. Text that the script puts on the
  page comes from `t("key")`.
- **A link, a button or bold words inside a sentence** are marked in the message as
  `<word>…</word>` and go into the child of the element that carries `data-slot="word"`. A
  translation keeps the marks and moves them to where its sentence needs them. Text reaches the
  page as text only, never as HTML.
- **To add a language**, copy `en.ts` to `<tag>.ts`, translate the values and list it in
  `LOCALES` in `src/i18n.ts`, in `inLanguage` in `index.html` and in the README. When the
  language is spoken in several countries, name one of them in `BROWSER_LANGUAGE` in
  `scripts/screenshot.mjs`, so that the browser check opens it the way such a browser asks for
  it. Fixes to a translation by native speakers are very welcome.

The export's README and the analysis guide stay in English: they are written for the assistant,
which reads English and answers in the language it is asked in.

The picture in the README is `docs/images/hero-light.png` and `hero-dark.png`: the demo after
about a minute, with the pointer on the current graph, in each colour scheme.
`pnpm build && node scripts/readme-picture.mjs` renders both.

The README has a Japanese version, `README.ja.md`. When a change touches what it says (the
highlights, how to start, the command-line recorder), change it too.
