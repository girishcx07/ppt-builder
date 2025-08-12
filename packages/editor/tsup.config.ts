import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    // 'components/index': 'src/components/index.ts',
  },
  format: ["cjs", "esm"],
  dts: true,
  splitting: false,
  treeshake: true,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom", "@ppt-builder/types", "@ppt-builder/core"],
  esbuildOptions: (options) => {
    options.jsx = "automatic";
    options.banner = {
      js: '"use client";',
    };
  },
});
