// PM2 process list for a self-hosted server (e.g. the Windows VPS at
// C:\Users\Administrator\code\refnused). Paths are relative to this file,
// so the folder can live anywhere. Build first (npm run build), then:
//   pm2 start ecosystem.config.cjs && pm2 save
// Both apps read the one .env.local at the repo root.
const path = require("node:path");

const next = path.join(__dirname, "node_modules", "next", "dist", "bin", "next");

module.exports = {
  apps: [
    {
      name: "website",
      cwd: path.join(__dirname, "refnused"),
      script: next,
      args: "start --port 3000",
      env: { NODE_ENV: "production" },
      max_memory_restart: "1G",
    },
    {
      name: "admin",
      cwd: path.join(__dirname, "admin"),
      script: next,
      args: "start --port 3001",
      env: { NODE_ENV: "production" },
      max_memory_restart: "1G",
    },
  ],
};
