import { Action, ActionPanel, Clipboard, Color, Icon, List, getPreferenceValues } from "@raycast/api";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { decodeBase64, encodeBase64, formatBytes, hexPreview, looksLikeBase64 } from "./lib/base64";

const PREVIEW_LIMIT = 20_000;

export default function Command() {
  const { primaryAction } = getPreferenceValues<Preferences>();
  const [searchText, setSearchText] = useState("");
  const [clipboardText, setClipboardText] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Clipboard.readText()
      .then(setClipboardText)
      .catch(() => undefined)
      .finally(() => setIsLoading(false));
  }, []);

  const fromClipboard = searchText.length === 0;
  const input = fromClipboard ? (clipboardText ?? "") : searchText;

  const items = useMemo(() => buildItems(input), [input]);

  const outputActions = (output: string, title: string) => {
    const copy = <Action.CopyToClipboard key="copy" title={`Copy ${title}`} content={output} />;
    const paste = <Action.Paste key="paste" title={`Paste ${title}`} content={output} />;
    return (
      <ActionPanel>
        <ActionPanel.Section>{primaryAction === "paste" ? [paste, copy] : [copy, paste]}</ActionPanel.Section>
        <ActionPanel.Section>
          <Action
            title="Use Result as Input"
            icon={Icon.ArrowRight}
            shortcut={{ modifiers: ["cmd"], key: "i" }}
            onAction={() => setSearchText(output)}
          />
        </ActionPanel.Section>
      </ActionPanel>
    );
  };

  return (
    <List
      isShowingDetail={items.length > 0}
      isLoading={isLoading}
      filtering={false}
      searchText={searchText}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder={clipboardText ? "Type to replace clipboard text…" : "Text or Base64 to convert…"}
    >
      {items.length === 0 ? (
        <List.EmptyView
          icon={Icon.Code}
          title="Type or copy something to convert"
          description="Encodes text to Base64, or decodes Base64 (standard or URL-safe)."
        />
      ) : (
        <List.Section title={fromClipboard ? "From Clipboard" : undefined}>
          {items.map((item) => (
            <List.Item
              key={item.id}
              icon={item.icon}
              title={item.title}
              subtitle={item.subtitle}
              detail={<List.Item.Detail markdown={item.markdown} metadata={item.metadata} />}
              actions={item.output !== undefined ? outputActions(item.output, item.outputTitle) : undefined}
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}

interface Item {
  id: string;
  icon: List.Item.Props["icon"];
  title: string;
  subtitle?: string;
  markdown: string;
  metadata?: ReactNode;
  output?: string;
  outputTitle: string;
}

function buildItems(input: string): Item[] {
  if (input.length === 0) return [];

  const encodeItem = (id: string, title: string, encoded: string): Item => ({
    id,
    icon: Icon.Lock,
    title,
    subtitle: truncate(encoded, 60),
    markdown: codeBlock(encoded),
    metadata: sizeMetadata(Buffer.byteLength(input, "utf8"), encoded.length),
    output: encoded,
    outputTitle: "Base64",
  });

  const encoded = encodeItem("encode", "Encode", encodeBase64(input));
  const encodedUrlSafe = encodeItem("encode-url", "Encode (URL-safe)", encodeBase64(input, "url-safe"));
  const decoded = decodeItem(input);

  return decoded.output !== undefined && looksLikeBase64(input)
    ? [decoded, encoded, encodedUrlSafe]
    : [encoded, encodedUrlSafe, decoded];
}

function decodeItem(input: string): Item {
  const result = decodeBase64(input);

  if (!result.ok) {
    return {
      id: "decode",
      icon: { source: Icon.LockUnlocked, tintColor: Color.SecondaryText },
      title: "Decode",
      subtitle: "Not valid Base64",
      markdown: `**Can't decode:** ${result.error}.`,
      outputTitle: "",
    };
  }

  const metadata = (
    <List.Item.Detail.Metadata>
      <List.Item.Detail.Metadata.Label title="Variant" text={result.variant === "url-safe" ? "URL-safe" : "Standard"} />
      <List.Item.Detail.Metadata.Label title="Content" text={result.kind === "text" ? "UTF-8 text" : "Binary"} />
      {result.mimeType && <List.Item.Detail.Metadata.Label title="MIME Type" text={result.mimeType} />}
      <List.Item.Detail.Metadata.Label title="Decoded Size" text={formatBytes(result.byteLength)} />
    </List.Item.Detail.Metadata>
  );

  if (result.kind === "text") {
    return {
      id: "decode",
      icon: Icon.LockUnlocked,
      title: "Decode",
      subtitle: truncate(result.text, 60),
      markdown: codeBlock(result.text),
      metadata,
      output: result.text,
      outputTitle: "Decoded Text",
    };
  }

  return {
    id: "decode",
    icon: Icon.LockUnlocked,
    title: "Decode",
    subtitle: `Binary data, ${formatBytes(result.byteLength)}`,
    markdown: `Decoded to binary data that isn't text. Copying gives you the bytes as hex.\n\n${codeBlock(hexPreview(result.hex))}`,
    metadata,
    output: result.hex,
    outputTitle: "Hex",
  };
}

function sizeMetadata(inputBytes: number, outputLength: number) {
  return (
    <List.Item.Detail.Metadata>
      <List.Item.Detail.Metadata.Label title="Input" text={formatBytes(inputBytes)} />
      <List.Item.Detail.Metadata.Label title="Output" text={`${outputLength.toLocaleString()} characters`} />
    </List.Item.Detail.Metadata>
  );
}

/** Fenced block that survives backticks in the content, so output is shown verbatim. */
function codeBlock(text: string): string {
  const preview = text.length > PREVIEW_LIMIT ? `${text.slice(0, PREVIEW_LIMIT)}\n… (preview truncated)` : text;
  const longestRun = Math.max(2, ...(preview.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longestRun + 1);
  return `${fence}\n${preview}\n${fence}`;
}

function truncate(text: string, max: number): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  return oneLine.length > max ? `${oneLine.slice(0, max - 1)}…` : oneLine;
}
