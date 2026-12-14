import { Research } from "@/components/research";
import { labMetadata } from "@/lib/seo";
import "./publication.css";

export const metadata = labMetadata({
  title: "Research",
  description:
    "Shaligram Labs research on reinforcement learning, language model evaluation, speculative decoding and web agents.",
  path: "/research",
});
export default function Page() {
  return <Research />;
}
