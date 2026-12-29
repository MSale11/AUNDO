import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repositoryRoot = process.cwd();
const scriptsDirectory = path.join(repositoryRoot, "scripts");

function runScript(name: string, args: string[] = []) {
  return spawnSync("bash", [path.join(scriptsDirectory, name), ...args], {
    cwd: repositoryRoot,
    encoding: "utf8",
    env: {
      PATH: process.env.PATH ?? "",
      HOME: process.env.HOME ?? "",
      NODE_ENV: process.env.NODE_ENV ?? "test",
      ENV_DIR: "/nonexistent",
    },
  });
}

describe("deployment scripts", () => {
  it("passes Bash syntax validation", () => {
    const scripts = readdirSync(scriptsDirectory).filter((file) => file.endsWith(".sh"));

    for (const script of scripts) {
      const result = spawnSync("bash", ["-n", path.join(scriptsDirectory, script)], {
        encoding: "utf8",
      });
      expect(result.status, `${script}: ${result.stderr}`).toBe(0);
    }
  });

  it("rejects an unknown deployment environment", () => {
    const result = runScript("deploy.sh", ["invalid"]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("staging|production");
  });

  it("requires explicit confirmation for production deployment", () => {
    const result = runScript("deploy.sh", ["production"]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CONFIRM_DEPLOY=production");
  });

  it("requires explicit confirmation before reading a restore", () => {
    const result = runScript("restore.sh", ["staging", "/tmp/backup"]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("CONFIRM_RESTORE=staging");
  });

  it("rejects an incomplete remote release SHA", () => {
    const result = runScript("deploy-remote.sh", ["staging", "abc123"]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("full lowercase commit SHA");
  });
});
