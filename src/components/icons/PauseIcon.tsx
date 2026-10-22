import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function PauseIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="6" y="4" width="4.5" height="16" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.2" fill="currentColor" stroke="none" />
    </IconBase>
  );
}
