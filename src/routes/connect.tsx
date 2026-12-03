import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink, Link2, RefreshCw } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { agentServerName, claudeInstallCommand } from "@/lib/agent-connection";

const appName = "Jesper Jacobi";
const clients = ["ChatGPT", "Claude", "Claude Code", "Other MCP clients"] as const;

export const Route = createFileRoute("/connect")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "Connect your AI assistant — Jesper Jacobi" },
      { name: "description", content: "Connect ChatGPT, Claude, Claude Code or another AI assistant to Jesper Jacobi's published analyses, and refresh your connection after updates." },
      { property: "og:title", content: "Connect your AI assistant — Jesper Jacobi" },
      { property: "og:description", content: "Connection and refresh instructions for Jesper Jacobi in ChatGPT, Claude, Claude Code and other MCP clients." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/connect" }],
  }),
  component: ConnectionGuide,
});

function CopyValue({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);
  return <div>
    <div className="flex items-start gap-3 rounded-md border border-border bg-muted/30 p-4">
      <code className="min-w-0 flex-1 break-all text-sm leading-7 text-foreground">{value || "Loading connection URL…"}</code>
      <Button variant="outline" size="icon" disabled={!value} aria-label={label} title={copied ? "Copied" : label} onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setError("");
          setCopied(true);
        } catch {
          setError("Copy is unavailable. Select the text above and copy it manually.");
        }
      }}>{copied ? <Check /> : <Copy />}</Button>
    </div>
    <span role="status" className="mt-2 block min-h-5 text-xs text-muted-foreground">{error || (copied ? "Copied to clipboard." : "")}</span>
  </div>;
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="list-decimal space-y-4 pl-5 text-sm leading-7 text-muted-foreground marker:text-primary">{children}</ol>;
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">{children}</a>;
}

function ConnectionGuide() {
  const [mcpUrl, setMcpUrl] = useState("");
  useEffect(() => { setMcpUrl(new URL("/mcp", window.location.origin).toString()); }, []);
  const command = mcpUrl ? claudeInstallCommand(appName, mcpUrl) : "";
  const claudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(appName)}&connectorUrl=${encodeURIComponent(mcpUrl)}`;

  return <>
    <Header />
    <main className="mx-auto max-w-4xl px-6 pb-20 pt-12 text-foreground md:pt-16">
      <section className="border-b border-border pb-8">
        <p className="mb-3 text-xs font-medium text-muted-foreground">JESPER JACOBI / ASSISTANT CONNECTIONS</p>
        <h1 className="font-display text-3xl font-bold md:text-4xl">Connect your AI assistant</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">Let your assistant read Jesper Jacobi’s published blog posts and Live Pulse analyses through a connection you authorize.</p>
        <h2 className="mb-3 mt-8 flex items-center gap-2 text-sm font-semibold"><Link2 className="size-4 text-primary" /> MCP server URL</h2>
        <CopyValue value={mcpUrl} label="Copy MCP server URL" />
      </section>

      <Tabs defaultValue="ChatGPT" className="mt-8">
        <TabsList aria-label="Choose your assistant" className="grid h-auto w-full grid-cols-2 gap-1 rounded-md md:grid-cols-4">
          {clients.map((client) => <TabsTrigger key={client} value={client} className="min-h-10 px-2 text-xs sm:text-sm">{client}</TabsTrigger>)}
        </TabsList>
        {clients.map((client) => <TabsContent key={client} value={client} className="mt-8">
          <section>
            <h2 className="mb-5 font-display text-xl font-semibold">Connect {client === "Other MCP clients" ? "another assistant" : client}</h2>
            {client === "ChatGPT" && <>
              <Steps>
                <li>Open <External href="https://chatgpt.com/#settings/Connectors/Advanced">ChatGPT’s Apps settings</External> and enable <strong className="text-foreground">Developer mode</strong>. Read its risk notice. If the option is unavailable, ask your ChatGPT admin to enable it.</li>
                <li>Open the <External href="https://chatgpt.com/plugins#settings/Connectors?create-connector=true&redirectAfter=%2Fplugins">New plugin dialog</External>.</li>
                <li>Enter <strong className="text-foreground">Jesper Jacobi</strong> as the name and paste the MCP server URL above into the URL field.</li>
                <li>Review the details, check <strong className="text-foreground">“I understand and want to continue”</strong>, then click <strong className="text-foreground">Create</strong>. ChatGPT shows this warning for every custom MCP server. Finish the sign-in and authorization prompts.</li>
                <li>Enable Jesper Jacobi from the chat composer, then ask ChatGPT to use Jesper Jacobi.</li>
              </Steps>
            </>}
            {client === "Claude" && <>
              <Button asChild disabled={!mcpUrl} className="mb-5" >
                <a href={mcpUrl ? claudeUrl : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!mcpUrl}>Add to Claude <ExternalLink /></a>
              </Button>
              <Steps>
                <li>Open <strong className="text-foreground">Add to Claude</strong> above. The connector name and URL will be filled in.</li>
                <li>Review the details and click <strong className="text-foreground">Add</strong>. Complete sign-in and authorize the connection when prompted.</li>
                <li>If the prefilled form does not open, visit <External href="https://claude.ai/customize/connectors">Claude’s Connectors page</External>, choose <strong className="text-foreground">Add custom connector</strong>, name it <strong className="text-foreground">Jesper Jacobi</strong> and paste the MCP server URL above.</li>
                <li>Enable the connector from the chat composer, then ask Claude to use Jesper Jacobi.</li>
              </Steps>
            </>}
            {client === "Claude Code" && <>
              <CopyValue value={command} label="Copy Claude Code install command" />
              <Steps>
                <li>Copy the command above and run it in a terminal. This installs the connection for use from any directory.</li>
                <li>Start Claude Code and run <code className="text-foreground">/mcp</code> to confirm Jesper Jacobi is connected. Select the connection to sign in and authorize access when prompted.</li>
                <li>Ask Claude Code to use Jesper Jacobi.</li>
              </Steps>
            </>}
            {client === "Other MCP clients" && <Steps>
              <li>Open your assistant’s MCP server or custom connector settings.</li>
              <li>Create a remote MCP server connection.</li>
              <li>Name it <strong className="text-foreground">Jesper Jacobi</strong> and paste the MCP server URL above.</li>
              <li>Finish any sign-in or authorization prompts.</li>
              <li>Enable the connection, then ask the assistant to use Jesper Jacobi.</li>
            </Steps>}
          </section>

          <section className="mt-10 border-t border-border pt-8">
            <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold"><RefreshCw className="size-5 shrink-0 text-primary" /> Refresh after the app changes</h2>
            <p className="mb-5 text-sm leading-7 text-muted-foreground">Assistants cache the tool list. After an update is published, refresh your connection to load the latest tools.</p>
            {client === "ChatGPT" && <Steps>
              <li>Open <External href="https://chatgpt.com/plugins">ChatGPT’s Plugins page</External> and select Jesper Jacobi.</li>
              <li>Scroll to <strong className="text-foreground">Information</strong> and click <strong className="text-foreground">Refresh</strong>.</li>
              <li>If the URL changed, delete the app from Plugins and repeat the connect steps with the latest URL. ChatGPT cannot change an existing app’s URL.</li>
              <li>Start a new chat and ask ChatGPT to use Jesper Jacobi.</li>
            </Steps>}
            {client === "Claude" && <Steps>
              <li>Open <External href="https://claude.ai/customize/connectors">Claude’s Connectors page</External> and select Jesper Jacobi.</li>
              <li>Refresh or update the connector’s tools.</li>
              <li>If the URL changed, remove the connector and repeat the connect steps with the latest URL. Claude cannot change an existing connector’s URL.</li>
              <li>Ask Claude to use Jesper Jacobi.</li>
            </Steps>}
            {client === "Claude Code" && <Steps>
              <li>Start a new Claude Code session. It loads the latest tools when it connects.</li>
              <li>If the URL changed, run <code className="break-all text-foreground">claude mcp remove {agentServerName(appName)}</code>, then run the install command above again with the latest URL.</li>
              <li>Ask Claude Code to use Jesper Jacobi.</li>
            </Steps>}
            {client === "Other MCP clients" && <Steps>
              <li>Open your assistant’s MCP server or connector settings.</li>
              <li>Select the Jesper Jacobi connection.</li>
              <li>Refresh the tool list, reload the server, or reconnect it.</li>
              <li>If the URL changed, paste the latest URL from above.</li>
              <li>Start a new chat or session and ask the assistant to use Jesper Jacobi.</li>
            </Steps>}
          </section>
        </TabsContent>)}
      </Tabs>
    </main>
  </>;
}