import { Research } from "@/components/research";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Web agent research by Siddid Pandey, qvost, at Shaligram Labs. Read the Reify paper, inspect its measurements, and download the source materials.",
  path: "/research",
});
export default function Page() {
  return <Research />;
}
