const reservedNames = new Set(["workspace", "computer-use", "claude-in-chrome", "claude-preview", "claude-browser"]);

export function agentServerName(name: string): string {
  const slug = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 63).replace(/-+$/g, "") || "lovable-app";
  return reservedNames.has(slug) ? `${slug}-app` : slug;
}

export function claudeInstallCommand(name: string, url: string): string {
  const quotedUrl = url.replace(/'/g, "'\\''");
  return `claude mcp add --scope user --transport http ${agentServerName(name)} '${quotedUrl}'`;
}