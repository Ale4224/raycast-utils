import { Action, ActionPanel, Icon, Keyboard, List, getPreferenceValues } from "@raycast/api";
import { useMemo, useState } from "react";
import { LoremUnit, UNITS, UNIT_ORDER, clampCount, describe, generateLorem, parseCount, randomSeed } from "./lib/lorem";

const UNIT_ICONS: Record<LoremUnit, Icon> = {
  paragraphs: Icon.Paragraph,
  sentences: Icon.Text,
  words: Icon.Lowercase,
};

export default function Command() {
  const { primaryAction, startWithLorem } = getPreferenceValues<Preferences>();
  const [searchText, setSearchText] = useState("");
  const [seed, setSeed] = useState(randomSeed);

  const requestedCount = parseCount(searchText);

  const results = useMemo(
    () =>
      UNIT_ORDER.map((unit) => {
        const count = clampCount(unit, requestedCount ?? UNITS[unit].defaultCount);
        const text = generateLorem(unit, count, { startWithLorem, seed });
        return { unit, count, text };
      }),
    [requestedCount, startWithLorem, seed],
  );

  return (
    <List
      isShowingDetail
      filtering={false}
      searchText={searchText}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="How many? (e.g. 5)"
    >
      {results.map(({ unit, count, text }) => {
        const copy = <Action.CopyToClipboard key="copy" content={text} />;
        const paste = <Action.Paste key="paste" content={text} />;

        return (
          <List.Item
            key={unit}
            icon={UNIT_ICONS[unit]}
            title={describe(unit, count)}
            detail={
              <List.Item.Detail
                markdown={text}
                metadata={
                  <List.Item.Detail.Metadata>
                    <List.Item.Detail.Metadata.Label title="Words" text={String(text.split(/\s+/).length)} />
                    <List.Item.Detail.Metadata.Label title="Characters" text={String(text.length)} />
                  </List.Item.Detail.Metadata>
                }
              />
            }
            actions={
              <ActionPanel>
                <ActionPanel.Section>{primaryAction === "paste" ? [paste, copy] : [copy, paste]}</ActionPanel.Section>
                <ActionPanel.Section>
                  <Action
                    title="Regenerate"
                    icon={Icon.ArrowClockwise}
                    shortcut={Keyboard.Shortcut.Common.Refresh}
                    onAction={() => setSeed(randomSeed())}
                  />
                </ActionPanel.Section>
              </ActionPanel>
            }
          />
        );
      })}
    </List>
  );
}
