import type { Publication } from "./research";

const path = "/research/pass-at-16";
export const preprintDate = "December 14, 2026";
export const supplement = path + "/score-distributions.zip";
export const articleTitle =
  "How often does a model that averages 93% get 100 out of 100?";
export const study = {
  name: "pass@16",
  slug: "pass-at-16",
  title: "What a pilot can predict about pass@16 variance",
  teaser:
    "Two tests have the same average score. Why is a perfect score about 259 times as likely on one of them?",
  summary:
    "Both tests average 92.99 out of 100. A perfect score is about 259 times as likely with ten variants of ten templates as with one variant of 100 templates. Can a pilot predict that change in spread?",
  author: "Shaligram Labs",
  year: 2026,
  updated: "2026-12-14",
  preprintDate,
  category: "Model evaluation",
  tags: ["GSM-Symbolic", "Qwen2.5-Math", "Sampling"],
  article: path + "/article",
  pdf: path + "/paper.pdf",
  source: null,
  system: null,
  resources: [
    { label: "LaTeX source", href: path + "/paper.tex" },
    { label: "Study code and data (ZIP)", href: path + "/reproduction.zip" },
    {
      label: "Score distributions and intervals (ZIP)",
      href: supplement,
    },
  ],
  metrics: [],
  abstractTitle: "Abstract",
  abstract: [
    "How well can a pilot predict the variance of a 100-question test on other templates? We study Guang Qiu's finite GSM-Symbolic design. We sample 16 of 64 recorded attempts per problem without replacement. One correct answer suffices to pass.",
    "A weighted comparison of pairs estimates the change in variance without bias over random splits. With the same observable pilot and a held-out mean of 98.5%, increasing the number of variants from one to ten can multiply the standard deviation by 0.725 or by 6.083. On 20 published splits, the median absolute relative error in predicting this ratio was 24.45% for our count estimator and 21.97% for Qiu's rule.",
  ],
  sections: [
    {
      kind: "text",
      id: "sampling",
      title: "Sampling design",
      paragraphs: [
        "We reuse Qwen2.5-Math-1.5B-Instruct answer counts from 5,000 problems. The pilot uses 160 problems from 15 sources. The remaining pool has 85 main templates, 85 P1 templates and 40 P2 templates. Each has 20 variants. The test takes 40, 30 and 30 problems from those levels, respectively.",
        "Within each level we draw distinct templates uniformly, then sample one, two, five or ten distinct variants independently for each template. Our results condition on the recorded counts. The calculations require no new model calls.",
      ],
    },
    {
      kind: "text",
      id: "pairs",
      title: "Estimating the change",
      paragraphs: [
        "Within each level, subtract the probability that two problems from different templates both pass from the corresponding probability for distinct variants of one template. This difference determines the slope of variance against the number of variants. Equation (3) combines the levels.",
        "The pilot shares four variant indices across templates in a level. We weight pairs from different templates so their indices agree with probability 1/20, then weight source groups according to their representation in the remaining pool. The estimate of the variance change is unbiased over random splits, pilot columns and attempts. It need not be accurate on any given split.",
      ],
    },
    {
      kind: "text",
      id: "limits",
      title: "Limits of one pilot",
      paragraphs: [
        "Theorem 1 bounds the ratio of standard deviations at v variants and one variant between √((20 − v)/19) and √(4v − 3) for positive baseline variance. The endpoints occur with identical pilots. At ten variants, no point forecast can guarantee relative error below 78.69% over compatible banks.",
        "Theorem 2 concerns the magnitude of average signed error when estimating absolute variance, measured in squared fractions. The minimum worst-case bias is about 1.306 × 10⁻⁸ with pilot counts and 3.199 × 10⁻⁵ with pass indicators alone. The proof uses a degree-16 polynomial and an exact certificate on all 65 possible counts. These bounds allow signed estimates.",
        "Reallocating one block of 16 attempts gives an unbiased variance estimator under a randomized pilot redesign. Individual forecasts remain noisy. Unbiasedness of variance does not extend to the ratio of standard deviations.",
      ],
    },
    {
      kind: "text",
      id: "coverage",
      title: "Interval coverage",
      paragraphs: [
        "On every one of the 20 held-out pools, the ten-template design has a probability above 5% of scoring 100/100. The usual sample standard error then equals zero and the true mean lies below 100%. No finite multiplier of that standard error can deliver 95% coverage on these pools. The separate supplement gives the full distributions and a conservative alternative.",
      ],
    },
    {
      kind: "text",
      id: "disclosure",
      title: "Data and AI use",
      paragraphs: [
        "The data come from Guang Qiu's public counts, released under the MIT license. See arXiv:2611.33622 and the source notes in the study archive. We used OpenAI Codex to develop and check the mathematics, write and run the analysis, and draft the paper and article. This preprint has not been peer reviewed.",
      ],
    },
  ],
  citation:
    "@techreport{shaligram2026pilot,\n  title={What a pilot can predict about pass@16 variance},\n  author={{Shaligram Labs}},\n  institution={Shaligram Labs},\n  year={2026},\n  note={Unreviewed preprint}\n}",
} satisfies Publication;
