export type VideoSource = "youtube" | "mp4";

/** YouTube only when the chapter has an id, we are online and it has not failed; otherwise the bundled mp4. */
export function chooseSource(input: {
  youtubeId: string | null;
  online: boolean;
  youtubeFailed: boolean;
}): VideoSource {
  return input.youtubeId !== null && input.online && !input.youtubeFailed ? "youtube" : "mp4";
}
