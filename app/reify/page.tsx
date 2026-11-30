import type { Metadata } from "next";
import { Quickstart } from "@/components/quickstart";
import { reify } from "@/lib/research";

export const metadata: Metadata = {
  title: "Reify | Typed MCP tools",
  description: reify.summary,
  alternates: {
    canonical: "https://shaligramlabs.vercel.app/systems/reify",
  },
};

export default function Page() {
  return <Quickstart />;
}
