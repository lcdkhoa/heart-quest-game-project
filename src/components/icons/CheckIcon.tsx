import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function CheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth={3} />
    </IconBase>
  );
}
