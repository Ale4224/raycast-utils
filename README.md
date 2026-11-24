# Personal Utils (Raycast)

A personal Raycast extension where small utilities live. Not published to the store; it runs as a local development extension.

## Commands

| Command | What it does |
| --- | --- |
| **Generate Lorem Ipsum** | Type a number in the search bar, pick Paragraphs / Sentences / Words, preview it, then copy (↵) or paste. `⌘R` regenerates. |
| **Quick Lorem Ipsum** | No UI: takes a count and unit as arguments and copies (or pastes) right away. Defaults to 3 paragraphs. |

Preferences (Raycast Settings → Extensions → Personal Utils): Enter copies or pastes, and whether text starts with "Lorem ipsum dolor sit amet…".

## Development

```sh
npm install
npm run dev     # imports the extension into Raycast and hot-reloads while you edit
npm run build   # type-check and build
npm run lint
```

After running `npm run dev` once, the extension stays in Raycast even after you stop the dev server.

## Adding a new util

1. Add an entry under `commands` in `package.json` (`name` must match the file name in `src/`).
2. Create `src/<name>.tsx` for a UI command (`mode: "view"`) or `src/<name>.ts` for an instant action (`mode: "no-view"`).
3. Put shared logic in `src/lib/`.
4. Command icons go in `assets/` (512×512 PNG); `npm run dev` picks everything up.
