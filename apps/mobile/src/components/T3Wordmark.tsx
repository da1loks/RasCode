import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedPath = withUniwind(Path);

export function T3Wordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  const aspectRatio = 61 / 64;
  return (
    <Svg
      accessibilityLabel="Rascode"
      height={props.height}
      width={props.height * aspectRatio}
      viewBox="34 32 61 64"
    >
      <ThemedPath
        d="M37 94V34H66C81 34 90 42 90 55C90 64 85 71 77 74L92 94H76L63 76H50V94H37ZM50 46V64H65C72 64 77 61 77 55C77 49 72 46 65 46H50Z"
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
      />
    </Svg>
  );
}
