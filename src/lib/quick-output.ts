import { Clipboard, closeMainWindow, getPreferenceValues, getSelectedText, showHUD } from "@raycast/api";

/** Argument if given, otherwise the selected text in the frontmost app, otherwise the clipboard. */
export async function readQuickInput(
  argument: string | undefined,
): Promise<{ text: string; source: string } | undefined> {
  if (argument) return { text: argument, source: "argument" };
  try {
    const selected = await getSelectedText();
    if (selected) return { text: selected, source: "selection" };
  } catch {
    // No selection, or no accessibility permission; fall back to the clipboard.
  }
  const clipboard = await Clipboard.readText();
  return clipboard ? { text: clipboard, source: "clipboard" } : undefined;
}

/** Copies or pastes per the extension's Primary Action preference, then confirms with a HUD. */
export async function deliver(text: string, what: string): Promise<void> {
  const { primaryAction } = getPreferenceValues<Preferences>();
  if (primaryAction === "paste") {
    await closeMainWindow();
    await Clipboard.paste(text);
    await showHUD(`Pasted ${what}`);
  } else {
    await Clipboard.copy(text);
    await showHUD(`Copied ${what}`);
  }
}
