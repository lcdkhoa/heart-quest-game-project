import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SCENES, SCENE_IDS } from "./sceneRegistry";
import { resolveStage } from "./stageRoutes";

const PUBLIC = join(process.cwd(), "public");
const SKY_TOKEN = /^var\(--lh-scene-sky-[a-z-]+\)$/;
const SEMANTIC = join(process.cwd(), "src/styles/semantic.ts");

describe("SCENES", () => {
  it("has the six scenes of the spec", () => {
    expect([...SCENE_IDS].sort()).toEqual(
      [
        "bien-huyet-tuong",
        "cua-ai-cuoi",
        "kho-bau",
        "me-cung-trai-tim",
        "phao-dai-mien-dich",
        "vuong-quoc-mau",
      ].sort(),
    );
  });

  it.each(SCENE_IDS)("%s has existing art and a sky token", (id) => {
    const scene = SCENES[id];
    for (const image of [scene.desktop, ...(scene.mobile ? [scene.mobile] : [])]) {
      expect(image.src.startsWith("/images/scenes/")).toBe(true);
      const file = join(PUBLIC, image.src);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size).toBeGreaterThan(0);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
    }
    expect(scene.sky).toMatch(SKY_TOKEN);
    const token = scene.sky.slice(4, -1);
    expect(readFileSync(SEMANTIC, "utf8")).toContain(`"${token}"`);
  });

  it("uses real art everywhere: no scene is flagged temporary and nothing points at tam/", () => {
    for (const id of SCENE_IDS) {
      expect(SCENES[id].tempBlur, id).toBeFalsy();
      expect(SCENES[id].desktop.src, id).not.toContain("/scenes/tam/");
    }
  });

  it("gives every scene its own portrait (-doc, about 9:16) for phones", () => {
    const seen = new Set<string>();
    for (const id of SCENE_IDS) {
      const mobile = SCENES[id].mobile;
      expect(mobile, id).toBeDefined();
      expect(mobile!.src, id).toBe(`/images/scenes/${id}-doc.webp`);
      expect(mobile!.width, id).toBeGreaterThanOrEqual(940);
      expect(mobile!.width, id).toBeLessThanOrEqual(941);
      expect(mobile!.height, id).toBe(1672);
      seen.add(mobile!.src);
    }
    expect(seen.size).toBe(SCENE_IDS.length);
  });

  it("covers every scene that resolveStage can return", () => {
    const paths = [
      "/ban-do",
      "/vuong-quoc-mau",
      "/phao-dai-mien-dich",
      "/me-cung-trai-tim",
      "/cua-ai-cuoi",
      "/kho-bau",
    ];
    for (const p of paths) {
      const { scene } = resolveStage(p);
      expect(scene).not.toBeNull();
      expect(SCENES[scene!]).toBeDefined();
    }
  });
});
