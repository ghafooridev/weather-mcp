import { spawn } from "node:child_process";

const commands = [
  ["server", ["run", "dev", "--workspace", "@weather-mcp/server"]],
  ["client", ["run", "dev", "--workspace", "@weather-mcp/client"]],
];

const children = commands.map(([name, args]) => {
  const child = spawn("npm", args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}`);
      process.exitCode = code;
      for (const other of children) {
        if (other !== child) other.kill();
      }
    }
  });

  return child;
});

process.on("SIGINT", () => {
  for (const child of children) child.kill("SIGINT");
});
