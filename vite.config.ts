import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const token = env.SLACK_TOKEN;

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api/slack": {
          target: "https://slack.com/api",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/slack/, ""),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              proxyReq.setHeader("Authorization", `Bearer ${token}`);
            });
          },
        },
      },
    },
  };
});
