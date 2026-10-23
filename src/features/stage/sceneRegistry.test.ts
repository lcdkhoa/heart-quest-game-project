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

  it("flags the temporary art (kho-bau, bien-huyet-tuong) and only that", () => {
    const temp = SCENE_IDS.filter((id) => SCENES[id].tempBlur).sort();
    expect(temp).toEqual(["bien-huyet-tuong", "kho-bau"]);
    for (const id of temp) expect(SCENES[id].desktop.src).toContain("/scenes/tam/");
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
