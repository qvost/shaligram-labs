import { Quickstart } from "@/components/quickstart";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Reify | Typed tools for web agents",
  description:
    "Reify compiles websites into typed MCP tools for an agent's current task. Explore supported protocols, measured latency, and local setup at Shaligram Labs.",
  path: "/systems/reify",
});

export default function Page() {
  return <Quickstart />;
}
