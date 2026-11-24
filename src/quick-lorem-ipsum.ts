import { Clipboard, LaunchProps, closeMainWindow, getPreferenceValues, showHUD } from "@raycast/api";
import { UNITS, clampCount, describe, generateLorem, isLoremUnit, parseCount, randomSeed } from "./lib/lorem";

export default async function Command(props: LaunchProps<{ arguments: Arguments.QuickLoremIpsum }>) {
  const { primaryAction, startWithLorem } = getPreferenceValues<Preferences>();
  const unit = isLoremUnit(props.arguments.unit) ? props.arguments.unit : "paragraphs";
  const count = clampCount(unit, parseCount(props.arguments.count) ?? UNITS[unit].defaultCount);
  const text = generateLorem(unit, count, { startWithLorem, seed: randomSeed() });

  if (primaryAction === "paste") {
    await closeMainWindow();
    await Clipboard.paste(text);
    await showHUD(`Pasted ${describe(unit, count).toLowerCase()} of lorem ipsum`);
  } else {
    await Clipboard.copy(text);
    await showHUD(`Copied ${describe(unit, count).toLowerCase()} of lorem ipsum`);
  }
}
