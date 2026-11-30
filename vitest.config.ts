import { defineConfig, mergeConfig } from "vitest/config"
import viteConfig from "./vite.config"

// Reaproveita a config do Vite (inclusive o alias "@") e liga o ambiente de navegador simulado
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["src/**/*.test.ts"],
    },
  }),
)