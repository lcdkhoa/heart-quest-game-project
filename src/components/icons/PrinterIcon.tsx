import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function PrinterIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 9V3.5h10V9" />
      <rect x="3.5" y="9" width="17" height="8" rx="2" />
      <path d="M7 14h10v6.5H7Z" />
    </IconBase>
  );
}
