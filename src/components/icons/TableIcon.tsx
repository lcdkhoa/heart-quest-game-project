import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function TableIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M3.5 15h17M9.5 10v9.5" />
    </IconBase>
  );
}
