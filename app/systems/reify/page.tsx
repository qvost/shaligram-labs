import { Quickstart } from "@/components/quickstart";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Install Reify and connect an MCP client",
  description:
    "Install the Reify CLI, run a local MCP gateway and configure Claude Code, OpenCode or Codex. Find setup examples for Rust, Python and TypeScript.",
  path: "/systems/reify",
});

export default function Page() {
  return <Quickstart />;
}
