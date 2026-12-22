import type { Publication } from "./research";

const path = "/research/mc-ucb";
const title = "When Monte Carlo UCB samples the wrong continuation";
export const articleTitle = "Why did all ten detours fail?";
export const dong = "https://arxiv.org/abs/2209.02864v2";

export const study = {
  name: "MC-UCB",
  slug: "mc-ucb",
  title,
  archiveTitle: articleTitle,
  teaser:
    "Replay a run of 20,000 episodes to see why the learner got every detour wrong.",
  summary:
    "In 20,000 episodes, Monte Carlo UCB made ten mistakes. All ten came after the same first move. Replay the run to see why the learner gives an optimal action a value of zero.",
  author: null,
  byline: "AI-generated draft for independent review",
  year: 2026,
  updated: "2026-12-14",
  preprintDate: "December 14, 2026",
  category: "Reinforcement learning",
  tags: ["Monte Carlo", "Exploration", "Value estimation"],
  article: path + "/article",
  pdf: path + "/paper.pdf",
  source: null,
  system: null,
  resources: [
    { label: "LaTeX source", href: path + "/paper.tex" },
    { label: "Code and data (ZIP)", href: path + "/reproduction.zip" },
    { label: "Strict greedy error (ZIP)", href: path + "/strict.zip" },
    { label: "Experiment summary (CSV)", href: path + "/summary.csv" },
    { label: "Dong, Wang and Ross, Theorem 1 and Algorithm 2", href: dong },
  ],
  metrics: [],
  abstractTitle: "Abstract",
  abstract: [
    "Two routes lead to the same final choice. Either route can earn a reward of one. Monte Carlo UCB takes the detour ten times in 20,000 episodes and makes all ten of its final mistakes on those trips. Its average return is 0.9995. Its estimate for the detour is zero and stays there even as the number of trials grows without bound.",
    "This draft gives counterexamples to the action and state value convergence claims in Theorem 1 of Dong, Wang and Ross, arXiv:2209.02864v2. It identifies when the observed returns average to the optimal action value and shows how independent exploration decisions restore convergence under the conditions below.",
  ],
  sections: [
    {
      kind: "text",
      id: "counterexample",
      title: "Which visits count?",
      paragraphs: [
        "In the two-step example, both initial actions pay zero and lead to the same state. There, action 0 pays one and action 1 pays zero. The two states start with identical estimates and counts. The learner chooses the same action at both states and credits each with the same return. Their tables agree again at the next episode.",
        "The proof on page 6 of Dong, Wang and Ross uses the mean over all visits to the successor just before equation (3). The visits following action 1 have a different mean. Every one earns zero. Inserting a state on that route makes its state estimate zero too. Every state and action pair still gets infinitely many samples.",
      ],
    },
    {
      kind: "text",
      id: "continuations",
      title: "When the estimate converges",
      paragraphs: [
        "For each sample, add up the gaps between the optimal value and the optimal action value of each later choice. Proposition 8 shows that the estimate for an infinitely sampled pair converges to its optimal value exactly when the mean of these sums tends to zero. This result assumes complete episodes, bounded rewards and uniform transience.",
        "The modified rule makes a fresh random choice at every decision between using an upper confidence bound and acting greedily. Theorem 10 proves almost sure convergence for finite acyclic models and for uniformly transient cyclic models that pass the elimination test in equation (10), with bounded rewards and complete episodes. It gives no finite sample rate.",
      ],
    },
    {
      kind: "text",
      id: "policy",
      title: "What the greedy policy loses",
      paragraphs: [
        "Both routes in the detour example are optimal. The learner can earn the best possible return from the start while estimating one route incorrectly. In a separate four-step example, breaking a tie by action number costs half a unit of return at a reachable state. The supplement gives an example with a strict preference for the worse action there.",
        "Cutting an episode short and assigning zero to the remaining return can also reverse a strict preference at the start. The draft constructs a different example for each fixed cutoff and evaluates the learned policy on the original process.",
      ],
    },
    {
      kind: "text",
      id: "experiments",
      title: "Reproduce the experiments",
      paragraphs: [
        "The main comparison covers 13 small environments, four methods and 12 seeds. Another 72 runs vary the exploration bonus, initialization and tie breaking in two environments. Each run lasts 20,000 episodes. Repeating a deterministic run adds no independent evidence.",
        "Extract the code and data archive and run python3 -B verify.py --full inside the review directory. The script checks the file hashes, Bellman equations and reported tables, then replays all 696 runs. The mathematical arguments still require independent review.",
      ],
    },
  ],
  citation:
    "@misc{mcucb2026continuation,\n  title={When {Monte Carlo UCB} samples the wrong continuation},\n  year={2026},\n  month=dec,\n  note={AI-generated draft for independent review, 14 December 2026}\n}",
} satisfies Publication;
