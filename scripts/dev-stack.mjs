import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const win = process.platform === "win32";
const npm = win ? "npm.cmd" : "npm";

const children = [];
let shuttingDown = false;

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of children) {
    if (!c.killed) {
      c.kill(win ? undefined : "SIGTERM");
    }
  }
}

function start(npmScript) {
  const child = spawn(npm, ["run", npmScript], {
    cwd: root,
    stdio: "inherit",
    shell: win,
    env: process.env,
  });
  children.push(child);
  child.on("exit", (code, signal) => {
    if (shuttingDown) return;
    if (signal || (code !== 0 && code !== null)) {
      shutdown();
      process.exit(code !== 0 && code !== null ? code : 1);
    }
  });
  return child;
}

start("server");
start("dev");

process.on("SIGINT", () => {
  shutdown();
  process.exit(0);
});
process.on("SIGTERM", () => {
  shutdown();
  process.exit(0);
});
