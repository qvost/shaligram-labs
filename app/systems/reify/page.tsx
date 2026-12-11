import { Quickstart } from "@/components/quickstart";
import { reify } from "@/lib/research";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Reify | Typed tools for web agents",
  description: reify.summary,
  path: "/systems/reify",
});

export default function Page() {
  return <Quickstart />;
}
