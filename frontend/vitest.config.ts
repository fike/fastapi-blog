import solidPlugin from "vite-plugin-solid";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [solidPlugin()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
    deps: {
      optimizer: {
        client: {
          include: ["solid-js", "@solidjs/router"],
        },
      },
    },
  },
  resolve: {
    conditions: ["development", "browser"],
  },
});
