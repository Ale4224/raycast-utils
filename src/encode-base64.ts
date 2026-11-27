import { LaunchProps, showHUD } from "@raycast/api";
import { encodeBase64 } from "./lib/base64";
import { deliver, readQuickInput } from "./lib/quick-output";

export default async function Command(props: LaunchProps<{ arguments: Arguments.EncodeBase64 }>) {
  const input = await readQuickInput(props.arguments.text);
  if (!input) {
    await showHUD("Nothing to encode: no argument, selection, or clipboard text");
    return;
  }
  const variant = props.arguments.variant === "url-safe" ? "url-safe" : "standard";
  const label = variant === "url-safe" ? "URL-safe Base64" : "Base64";
  await deliver(encodeBase64(input.text, variant), `${label} of ${input.source}`);
}
