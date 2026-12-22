import type { Publication } from "./research";

const path = "/research/random-width";
const title =
  "Calibrated K-SEQ dominates recursive rejection sampling, and the cost of conditioning on draft width";
export const articleTitle = "Can we always pick a proposed token?";
export const baliga = "https://zenodo.org/records/24635358";
export const nowicki = "https://zenodo.org/records/24952509";
export const pythia = path + "/pythia.zip";

export const study = {
  name: "Random width",
  slug: "random-width",
  title,
  archiveTitle: articleTitle,
  teaser:
    "Change how the verifier chooses a token. See which of 16 cases forces it to reject a draft.",
  summary:
    "A verifier can accept all 16 cases in a two-token example. Requiring the right distribution at each draft count cuts that to 15. Compare both rules and two fixed-width samplers on Pythia.",
  author: "Shaligram Labs",
  year: 2026,
  updated: "2026-12-14",
  preprintDate: "December 14, 2026",
  category: "Speculative decoding",
  tags: ["Draft width", "K-SEQ", "Pythia"],
  article: path + "/article",
  pdf: path + "/paper.pdf",
  source: null,
  system: null,
  resources: [
    { label: "LaTeX source", href: path + "/paper.tex" },
    {
      label: "Proof checks and sampler (ZIP)",
      href: path + "/reproduction.zip",
    },
    { label: "Pythia data and code (ZIP)", href: pythia },
    {
      label: "Baliga, Xie and Byju, Corollary 15 and Section 12",
      href: baliga,
    },
    { label: "Nowicki and Eve, fixed-width analysis", href: nowicki },
  ],
  metrics: [],
  abstractTitle: "Abstract",
  abstract: [
    "A draft model proposes A or B with equal probability. A fair coin decides whether it proposes one token or two independent tokens for the same position. Choosing A whenever it appears gives A with probability 5/8 and always reuses a draft. If we require that same 5/8 probability separately at each draft count, the best acceptance rate falls to 15/16.",
    "We give the sharp cost of conditioning on the draft count for a given width distribution and vocabulary size. Separately, we prove that at any fixed width, calibrated K-SEQ accepts at least as much probability mass as recursive rejection sampling for every token.",
  ],
  sections: [
    {
      kind: "text",
      id: "width",
      title: "What the observer knows",
      paragraphs: [
        "In the example, an observer who knows the count sees A half the time with one draft and three quarters of the time with two. Only the pooled distribution matches the target. A timing signal that reveals the count can expose the same difference.",
        "At each step, draw a fresh external count independently of the token draws given the current prefix. Matching the target after averaging over that count preserves the output sequence law. The guarantee need not survive conditioning on the count.",
        "For two widths a < b with probabilities π and 1 − π, write r = a/b. Over draft and target distributions on at least two tokens, the largest difference between the two optimal acceptance rates is π(1 − π)(1 − r) r^(a/(b − a)). Across growing vocabularies and many widely separated widths, the supremum is 1/2. At fixed mean count, a fixed width or a mixture of adjacent widths is optimal.",
      ],
    },
    {
      kind: "text",
      id: "k-seq",
      title: "Calibrated K-SEQ at a fixed width",
      paragraphs: [
        "Baliga, Xie and Byju proved the comparison for two tokens in Corollary 15 and left the general case open in Section 12. For every finite vocabulary and every fixed number k of independent, identically distributed drafts at one position, calibrated K-SEQ accepts at least as often as recursive rejection sampling (RRS).",
        "For each token x, the probability of accepting a draft and returning x is at least as high under calibrated K-SEQ. Summing over x gives the overall comparison. This result covers neither sampling without replacement nor tree verification. It does not assert that K-SEQ is optimal.",
      ],
    },
    {
      kind: "text",
      id: "pythia",
      title: "One-step acceptance on Pythia",
      paragraphs: [
        "We used Pythia-70m as the draft and Pythia-160m as the target on 12 hand-written prompts. With equal odds of one or eight drafts, mean optimal acceptance increased from 78.9623% under per-width exactness to 87.6152% under pooled exactness, a gain of 8.65 percentage points.",
        "With exactly four drafts, RRS averaged 79.90% acceptance and calibrated K-SEQ averaged 83.73%, a gain of 3.83 percentage points. The fixed-width optimum averaged 90.84%. These calculations use next-token probabilities. We did not measure throughput.",
      ],
    },
    {
      kind: "text",
      id: "disclosure",
      title: "Data and AI use",
      paragraphs: [
        "The Pythia archive includes the prompts, model probabilities and comparison code. We used OpenAI Codex to help develop and check the mathematics, run the analysis and draft the paper and article. This preprint has not been peer reviewed.",
      ],
    },
  ],
  citation:
    "@techreport{shaligram2026width,\n  title={" +
    title +
    "},\n  author={{Shaligram Labs}},\n  institution={Shaligram Labs},\n  year={2026},\n  note={Unreviewed preprint}\n}",
} satisfies Publication;
