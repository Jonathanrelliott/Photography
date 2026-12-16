// Serves the site, with its API, to every network this computer is on.
//   npm run dev      live-reloading site on port 5173
//   npm run network  built site on port 8090 (API port 8788 is also the Tailscale address)
// Only the site port is open to the network; the API port is this computer only.
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import { createServer, preview } from "vite";

const dev = process.argv[2] === "dev";
const apiPort = dev ? 8789 : 8788;

fs.mkdirSync("dist", { recursive: true }); // Wrangler needs the folder to exist.
let stopping = false;
let api;
function startApi() {
  const child = spawn(
    process.execPath,
    ["node_modules/wrangler/bin/wrangler.js", "pages", "dev", "dist", "--port", String(apiPort), "--ip", "127.0.0.1"],
    { stdio: ["ignore", dev ? "ignore" : "inherit", "inherit"] },
  );
  child.on("exit", (code) => {
    if (child !== api) return; // stopped on purpose by killApi
    if (!stopping) console.error(`The API stopped (is port ${apiPort} already in use?)`);
    stop(code ?? 1);
  });
  api = child;
}
function killApi() {
  const child = api;
  api = null;
  try {
    // Wrangler starts its own child process, which Windows would otherwise leave running.
    if (process.platform === "win32") execSync(`taskkill /pid ${child.pid} /t /f`, { stdio: "ignore" });
    else child.kill();
  } catch {}
}
startApi();

// Wrangler reads .env only when it starts. Without this, the pages would pick up a
// changed setting and the API would keep the old one.
if (dev) {
  const read = () => (fs.existsSync(".env") ? fs.readFileSync(".env", "utf8") : "");
  let last = read();
  fs.watchFile(".env", { interval: 1000 }, () => {
    const now = read();
    if (now === last || stopping) return;
    last = now;
    console.log("  .env changed, restarting the API…");
    killApi();
    setTimeout(() => !stopping && !api && startApi(), 1000);
  });
}

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  if (api) killApi();
  process.exit(code);
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => stop());

const network = {
  host: "0.0.0.0",
  allowedHosts: [".ts.net", ".local", os.hostname().toLowerCase()],
  proxy: { "/api": { target: `http://127.0.0.1:${apiPort}`, xfwd: true } },
};

try {
  let port;
  if (dev) {
    const server = await createServer({ server: { ...network, port: 5173 } });
    await server.listen();
    port = server.httpServer.address().port;
  } else {
    await preview({ preview: { ...network, port: 8090, strictPort: true } });
    port = 8090;
  }
  console.log(`\n  This computer:  http://localhost:${port}`);
  const label = (name) => (/^(wi-?fi|wlan)/i.test(name) ? "Phone on Wi-Fi" : name);
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const a of list)
      if (a.family === "IPv4" && !a.internal) console.log(`  ${label(name)}:  http://${a.address}:${port}`);
  console.log("");
} catch (e) {
  console.error(e.message);
  stop(1);
}
