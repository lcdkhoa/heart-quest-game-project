import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function RestartIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M19 20 9 12l10-8v16zM5 19V5" />
    </IconBase>
  );
}
