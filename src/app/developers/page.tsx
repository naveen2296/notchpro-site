import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { Terminal } from "@/components/sections/DevSection";

export const metadata: Metadata = {
  title: "Developer API",
  description: "Put notices and live activities on the NotchPro island from scripts, CI and AI agents, and answer Claude Code permission requests from the notch.",
};

const TOC = [
  ["start", "Turn it on"],
  ["endpoints", "Endpoints"],
  ["notify", "Notices"],
  ["activities", "Live activities"],
  ["claude-code", "Claude Code"],
  ["codex-shell", "Codex and shell"],
  ["security", "Security"],
];

const Code = ({ children }: { children: string }) => (
  <pre data-lenis-prevent>
    <code>{children}</code>
  </pre>
);

export default function DevelopersPage() {
  return (
    <>
      <PageHero
        eyebrow="Developer API"
        title="Your scripts, on the island."
        accent={["island."]}
        lead="NotchPro can listen on your own PC so builds, scripts and AI agents can put notices and live activities on the notch, and so you can answer Claude Code from it."
        meta="HTTP · 127.0.0.1 only · default port 9999 · off by default"
      >
        <Reveal delay={0.35} className="mt-10 max-w-[760px]">
          <Terminal />
        </Reveal>
      </PageHero>

      <section className="pb-28 pt-10" data-tone="teal">
        <div className="container-x grid gap-12 lg:grid-cols-[220px_1fr]">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-28">
              <div className="eyebrow">On this page</div>
              <ul className="mt-4 space-y-2 border-l border-white/[0.08]">
                {TOC.map(([id, l]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="-ml-px block border-l border-transparent pl-4 text-[14px] text-ink/55 transition hover:border-cyan hover:text-ink">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <article className="prose-np glass glass-dark max-w-[860px] rounded-[26px] p-6 sm:p-10">
            <h2 id="start" className="!mt-0">
              Turn it on
            </h2>
            <ol>
              <li>
                Open <strong>Settings › Developer</strong> in NotchPro and switch the API on.
              </li>
              <li>
                Click <strong>Copy</strong> to copy your token. Every request sends it as <code>Authorization: Bearer &lt;token&gt;</code>.
              </li>
              <li>
                Send requests to <code>http://127.0.0.1:9999</code> (the port can be changed in the same place).
              </li>
            </ol>
            <p>
              Check it&apos;s listening with <code>GET /v1/ping</code>.
            </p>

            <h2 id="endpoints">Endpoints</h2>
            <div className="table-box">
              <table>
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Path</th>
                    <th>What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["GET", "/v1/ping", "Health check"],
                    ["POST", "/v1/notify", "A notice that shows on the island for a few seconds"],
                    ["POST", "/v1/activity", "A live activity on the pill; post the same id again to update it"],
                    ["DELETE", "/v1/activity/{id}", "Remove a live activity"],
                    ["POST", "/v1/claude", "Claude Code hook events: approvals and agent activity"],
                    ["POST", "/v1/codex", "Codex's notify payload: a “Codex finished” notice"],
                    ["POST", "/v1/shell", "Shell commands as live activities"],
                  ].map(([m, p, d]) => (
                    <tr key={p + m}>
                      <td>
                        <code>{m}</code>
                      </td>
                      <td>
                        <code>{p}</code>
                      </td>
                      <td>{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="notify">Notices</h2>
            <p>
              <code>POST /v1/notify</code> with <code>{"{ title, message?, glyph?, accent?, seconds?, priority? }"}</code>.
            </p>
            <ul>
              <li>
                <code>accent</code> is a colour like <code>#FF30D158</code> (alpha first).
              </li>
              <li>
                <code>glyph</code> is a Segoe Fluent Icons character.
              </li>
              <li>
                <code>priority</code> is <code>Low</code>, <code>Normal</code>, <code>High</code> or <code>Critical</code>. While Focus is on, low-priority
                islands stay quiet.
              </li>
            </ul>
            <Code>{`curl -X POST http://127.0.0.1:9999/v1/notify \\
  -H "Authorization: Bearer $NOTCHPRO_TOKEN" -H "Content-Type: application/json" \\
  -d '{"title":"Deploy finished","message":"prod · 2m 14s","accent":"#FF30D158"}'`}</Code>

            <h2 id="activities">Live activities</h2>
            <p>
              <code>POST /v1/activity</code> with <code>{"{ id, title, detail?, glyph?, accent?, progress?, priority?, ttlSeconds? }"}</code>.{" "}
              <code>progress</code> runs from 0 to 1. Post the same <code>id</code> again to update it, and remove it with{" "}
              <code>DELETE /v1/activity/{"{id}"}</code>.
            </p>
            <Code>{`$h = @{ Authorization = "Bearer $env:NOTCHPRO_TOKEN" }
$body = @{ id = "build"; title = "Building…"; progress = 0.3 } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:9999/v1/activity -Method Post -Headers $h -ContentType application/json -Body $body

# …later
Invoke-RestMethod http://127.0.0.1:9999/v1/activity/build -Method Delete -Headers $h`}</Code>

            <h2 id="claude-code">Claude Code: approvals and agent activity</h2>
            <p>
              Claude Code can call NotchPro directly with <code>http</code> hooks. In NotchPro, open <strong>Settings › Developer</strong> and click{" "}
              <strong>Copy Claude Code hooks config</strong>, then merge it into <code>%USERPROFILE%\.claude\settings.json</code>. It looks like this:
            </p>
            <Code>{`{
  "hooks": {
    "PermissionRequest": [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 600,
                                         "headers": { "Authorization": "Bearer <your token>" } }] }],
    "UserPromptSubmit": [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }],
    "PostToolUse":      [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }],
    "Notification":     [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }],
    "Stop":             [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }]
  }
}`}</Code>
            <ul>
              <li>
                <strong>PermissionRequest:</strong> when Claude is blocked on a permission, an <strong>Allow / Deny</strong> island appears and your answer goes
                back to Claude Code. Answer in the terminal instead and the island clears itself. If nobody answers within 9 minutes, Claude Code falls back to
                its normal prompt.
              </li>
              <li>
                <strong>UserPromptSubmit and PostToolUse:</strong> a “Claude · working” activity on the pill, showing the current tool.
              </li>
              <li>
                <strong>Stop:</strong> “Claude finished”.
              </li>
              <li>
                <strong>Notification:</strong> for example “Claude is waiting for your input”.
              </li>
            </ul>

            <h2 id="codex-shell">Codex and shell activity</h2>
            <p>
              <code>POST /v1/codex</code> takes the payload Codex passes to its <code>notify</code> program and shows a “Codex finished” notice.
            </p>
            <p>
              <code>POST /v1/shell</code> takes <code>{'{ event: "start" | "end", id, command, exitCode?, seconds?, minSeconds? }'}</code>. Send{" "}
              <code>start</code> when a command begins and <code>end</code> when it finishes. Commands still running after <code>minSeconds</code> (10 by
              default) become a live activity, so quick ones never flicker, and finish with a “Command finished” or “Command failed” notice.
            </p>

            <h2 id="security">Security</h2>
            <ul>
              <li>Off until you turn it on.</li>
              <li>
                Listens on <code>127.0.0.1</code> only, so other devices on your network can&apos;t reach it.
              </li>
              <li>Every request needs your install&apos;s token. Treat it like a password; you can copy it again from Settings at any time.</li>
            </ul>
          </article>
        </div>
      </section>
    </>
  );
}
