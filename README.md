# Personal Utils (Raycast)

A personal Raycast extension where small utilities live. Not published to the store; it runs as a local development extension.

## Commands

| Command | What it does |
| --- | --- |
| **Generate Lorem Ipsum** | Type a number in the search bar, pick Paragraphs / Sentences / Words, preview it, then copy (↵) or paste. `⌘R` regenerates. |
| **Quick Lorem Ipsum** | No UI: takes a count and unit as arguments and copies (or pastes) right away. Defaults to 3 paragraphs. |
| **Base64 Encode / Decode** | Converts the clipboard, or whatever you type, and previews Encode, Encode (URL-safe) and Decode side by side. Decode accepts standard or URL-safe Base64, missing padding, line breaks and `data:…;base64,` URIs; binary results are shown and copied as hex. `⌘I` feeds a result back in as input. |
| **Encode Base64** | No UI: encodes the argument, else the selected text, else the clipboard, and copies (or pastes) the result. Optional URL-safe variant. |
| **Decode Base64** | No UI: same input order as Encode Base64; shows a HUD with the reason if the input isn't valid Base64. |

Preferences (Raycast Settings → Extensions → Personal Utils): whether Enter and the quick commands copy or paste, and whether text starts with "Lorem ipsum dolor sit amet…".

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
