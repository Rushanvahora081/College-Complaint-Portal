const { execSync } = require("node:child_process");

const ports = [3000, 5173, 5174, 5175, 5176, 5177];

function getPidsForPortWindows(port) {
  try {
    const output = execSync(`netstat -ano | findstr :${port}`, {
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
    });
    const pids = new Set();
    output
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const parts = line.split(/\s+/);
        const pid = parts[parts.length - 1];
        if (/^\d+$/.test(pid)) pids.add(pid);
      });
    return [...pids];
  } catch {
    return [];
  }
}

function killPidWindows(pid) {
  try {
    execSync(`taskkill /PID ${pid} /F`, {
      stdio: ["ignore", "ignore", "ignore"],
    });
    return true;
  } catch {
    return false;
  }
}

if (process.platform !== "win32") {
  process.exit(0);
}

const killed = [];
for (const port of ports) {
  const pids = getPidsForPortWindows(port);
  for (const pid of pids) {
    if (killPidWindows(pid)) {
      killed.push({ port, pid });
    }
  }
}

if (killed.length > 0) {
  const msg = killed.map((x) => `${x.pid}@${x.port}`).join(", ");
  console.log(`Freed dev ports by stopping: ${msg}`);
}
