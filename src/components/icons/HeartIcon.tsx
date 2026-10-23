import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function HeartIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 20s-8-4.9-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.4C20 15.1 12 20 12 20Z" />
    </IconBase>
  );
}
