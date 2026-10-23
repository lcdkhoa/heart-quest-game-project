import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function MapIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </IconBase>
  );
}
