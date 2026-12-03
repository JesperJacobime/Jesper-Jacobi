import { describe, expect, it } from "vitest";
import { agentServerName, claudeInstallCommand } from "@/lib/agent-connection";

describe("Assistant connection commands", () => {
  it("uses the brand slug and installs for all directories", () => {
    expect(claudeInstallCommand("Jesper Jacobi", "https://jesperjacobi.com/mcp")).toBe("claude mcp add --scope user --transport http jesper-jacobi 'https://jesperjacobi.com/mcp'");
  });
  it("normalizes accents and limits server names to 63 characters", () => {
    expect(agentServerName("  Jésper / Jacobi  ")).toBe("jesper-jacobi");
    expect(agentServerName("a".repeat(100))).toBe("a".repeat(63));
  });
  it("avoids reserved and empty server names", () => {
    expect(agentServerName("workspace")).toBe("workspace-app");
    expect(agentServerName("🎵")).toBe("lovable-app");
  });
  it("escapes single quotes in the URL", () => {
    expect(claudeInstallCommand("Jesper Jacobi", "https://example.com/a'b/mcp")).toBe("claude mcp add --scope user --transport http jesper-jacobi 'https://example.com/a'\\''b/mcp'");
  });
});