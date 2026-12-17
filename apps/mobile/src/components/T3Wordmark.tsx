import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedPath = withUniwind(Path);

export function T3Wordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  const aspectRatio = 58 / 60;
  return (
    <Svg
      accessibilityLabel="Rascode"
      height={props.height}
      width={props.height * aspectRatio}
      viewBox="21 20 58 60"
    >
      <ThemedPath
        d="M26 77V23H49C63 23 70 29 70 38C70 48 62 54 49 54H37V77H26ZM37 32V45H49C55 45 59 43 59 38C59 34 55 32 49 32H37ZM48 59H59L74 77H63L48 59Z"
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
      />
    </Svg>
  );
}
