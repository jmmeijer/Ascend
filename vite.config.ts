import { defineConfig } from "vite";
export default defineConfig({
  base: "/Ascend/",
  define: {
    "import.meta.env.VITE_ASCEND_BUILD": JSON.stringify(
      process.env.GITHUB_SHA?.slice(0, 12) || "local",
    ),
  },
});
