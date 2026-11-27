import { LaunchProps, showHUD } from "@raycast/api";
import { decodeBase64 } from "./lib/base64";
import { deliver, readQuickInput } from "./lib/quick-output";

export default async function Command(props: LaunchProps<{ arguments: Arguments.DecodeBase64 }>) {
  const input = await readQuickInput(props.arguments.text);
  if (!input) {
    await showHUD("Nothing to decode: no argument, selection, or clipboard text");
    return;
  }
  const result = decodeBase64(input.text);
  if (!result.ok) {
    await showHUD(`Can't decode ${input.source}: ${result.error}`);
    return;
  }
  if (result.kind === "binary") {
    await deliver(result.hex, `decoded ${input.source} as hex (binary data)`);
  } else {
    await deliver(result.text, `decoded ${input.source}`);
  }
}
