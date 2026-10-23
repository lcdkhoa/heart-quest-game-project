import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function CompassIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M15.8 8.2 13.5 13.5 8.2 15.8 10.5 10.5Z" fill="currentColor" stroke="none" />
    </IconBase>
  );
}
