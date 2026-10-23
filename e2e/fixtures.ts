import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

/**
 * Chapter videos are YouTube-first (D-11). E2E must not depend on the network, so youtube.com is blocked
 * for every test and the player deterministically falls back to the bundled mp4.
 */
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(
      /^https?:\/\/([^/]+\.)?(youtube\.com|youtube-nocookie\.com|ytimg\.com|ggpht\.com)\//,
      (r) => r.abort(),
    );
    await provide(context);
  },
});
