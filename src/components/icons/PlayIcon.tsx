import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function PlayIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"
        fill="currentColor"
        stroke="none"
      />
    </IconBase>
  );
}
