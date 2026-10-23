import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function MusicIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.6" fill="currentColor" />
      <circle cx="17.5" cy="16" r="2.6" fill="currentColor" />
    </IconBase>
  );
}
