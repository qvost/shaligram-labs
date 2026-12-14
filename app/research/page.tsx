import { Research } from "@/components/research";
import { labMetadata } from "@/lib/seo";
import "./publication.css";

export const metadata = labMetadata({
  title: "Research",
  description:
    "Research and methods for evaluating language models and web agents from Shaligram Labs.",
  path: "/research",
});
export default function Page() {
  return <Research />;
}
