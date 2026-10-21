import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function ClockIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2M9 2h6" />
    </IconBase>
  );
}
