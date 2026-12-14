import Link from "next/link";
import {
  articleTitle,
  baliga,
  nowicki,
  pythia,
  study,
} from "@/lib/random-width";
import { publicationPath } from "@/lib/research";
import { labMetadata } from "@/lib/seo";
import { PythiaExplorer, TokenDemo } from "./experiments";
import "../../publication.css";
import styles from "./width.module.css";

const base = labMetadata({
  title: articleTitle,
  description:
    "Change the target probability to see why one or two drafts can give 100% acceptance or 93.75%. Compare both guarantees and two fixed-width samplers on 12 Pythia prompts.",
  path: study.article,
});

const shareImage = {
  url: publicationPath(study) + "/share.png",
  width: 1200,
  height: 630,
  alt: "A two-token example where exact acceptance falls from 16 out of 16 to 15 out of 16 when the output distribution must match at each draft count.",
};

export const metadata = {
  ...base,
  openGraph: { ...base.openGraph, images: [shareImage] },
  twitter: {
    ...base.twitter,
    card: "summary_large_image",
    images: [shareImage],
  },
};

export default function Page() {
  return (
    <article className="study-article page-width">
      <div className="study-toplinks">
        <Link href="/research">All research</Link>
        <Link href={publicationPath(study)}>Read the paper</Link>
      </div>
      <div className="opening">
        <div className="question">
          <h1 data-motion-title>{articleTitle}</h1>
          <p>
            A small model proposes either one token or two for the same
            position. A fair coin decides how many. Each draft is independently
            A or B with equal probability. The larger model assigns A
            probability 5/8.
          </p>
          <p>
            Pick A whenever it appears. Otherwise pick B. You get exactly the
            right mix and accept a draft every time. Now select{" "}
            <strong>Per width</strong> to require five A outputs in each row.
            Which draft do you have to reject?
          </p>
          <p className="byline">
            {study.author} ·{" "}
            <time dateTime="2026-12-14">{study.preprintDate}</time> · Unreviewed
            preprint
          </p>
        </div>
        <TokenDemo />
      </div>
      <div className="article-copy">
        <p>
          With one draft, A appears in four of eight cases. With two, only BB
          rules it out, so A appears in six of eight. Pool the rows and you get
          ten out of sixteen. That gives A probability{" "}
          <strong>5/8, or 62.5%</strong>.
        </p>
        <p>
          Each square has probability 1/16. We repeat each pair twice so the
          verifier can make a different choice on two copies of BA, just as it
          could by flipping a coin.
        </p>
        <p>
          To get five A outputs in each row, switch one BA output from A to B.
          Both were proposed, so you still accept. In the top row you need one
          more A, and the only drafts left are B. You have to reject one and
          return A as a correction. That leaves{" "}
          <strong>15/16, or 93.75%</strong>, the best possible acceptance rate
          under this requirement.
        </p>
        <p>
          Try setting the target to 6/8. Even if you take every A on offer, you
          have ten and need twelve. Both rules now need two corrections.
        </p>

        <h2>What can the observer see?</h2>
        <p>
          At the original target, someone who knows there was only one draft
          sees A with probability 50% under the pooled rule. Someone who knows
          there were two sees 75%. Both can tell the difference from 62.5%.
          Response time can reveal the draft count too.
        </p>
        <p>
          For a whole response, draw a fresh count at every step from the
          schedule used to calibrate that step. Given the text so far, the count
          must be independent of the token draws. Averaging over it then gives
          the target next-token distribution at every prefix.
        </p>
        <p>
          Why draw again? Keep the same fair drafts and target for a second
          position. If you reuse the first coin flip, the chance of AA is the
          average of (1/2)² and (3/4)², or 26/64. With a fresh flip it is
          (5/8)², or 25/64. Hiding the count alone is not enough.
        </p>

        <h2>How much can pooling save?</h2>
        <p>
          For equal odds of one or two drafts, the 6.25 percentage points above
          are the most you can gain, even with a larger vocabulary. More
          generally, let the two widths be <i>a</i> and <i>b</i>, with <i>a</i>{" "}
          &lt; <i>b</i>. Choose the smaller width with probability π and write{" "}
          <i>r</i> = <i>a</i>/<i>b</i>. The largest gap between the two optima
          is
        </p>
        <div className={styles.formula}>
          π(1 − π)(1 − <i>r</i>) <i>r</i>
          <sup>
            <i>a</i>/(<i>b</i> − <i>a</i>)
          </sup>
          .
        </div>
        <p>
          With <i>V</i> tokens and <i>m</i> possible widths, the gain can
          approach (1 − 1/min(<i>V</i>, <i>m</i>))/2. Four tokens and four
          widely separated widths can bring the two optima close to 100% and
          62.5%. As both counts grow, the supremum approaches 50 percentage
          points.
        </p>
        <p>
          This compares verifiers on the same schedule. If you can choose the
          schedule at a given mean, use a fixed count for an integer mean or mix
          the two adjacent counts otherwise. Each extra independent draft adds
          less chance of hitting any given set of tokens.
        </p>

        <h2>One draft or eight on Pythia</h2>
        <p>
          We wrote 12 English prompts before running the models and kept all 12.
          For each prompt,{" "}
          <a href="https://proceedings.mlr.press/v202/biderman23a.html">
            Pythia-70m
          </a>{" "}
          supplied the draft probabilities and Pythia-160m supplied the target.
          We used all 50,304 logits at temperature 1, with no added special
          tokens or filtering.
        </p>
        <p>
          Give each listed count equal probability. With one or eight drafts,
          mean optimal acceptance rose from 78.9623% to 87.6152%, a gain of
          <strong> 8.65 percentage points</strong>. Select the floorboards
          prompt and then the Python function. The gain changes from 2.88 to
          11.04 points.
        </p>
        <PythiaExplorer />
        <p>
          We calculated both optima for each prompt, then averaged with equal
          weights. These are one-step probabilities on these prompts. We did not
          measure generation time or throughput.
        </p>
        <details className={styles.method}>
          <summary>How we computed the optima</summary>
          <p>
            Take any set of tokens with target mass <i>P</i> and draft mass{" "}
            <i>Q</i>. At width <i>k</i>, all drafts miss that set with
            probability (1 − <i>Q</i>)
            <sup>
              <i>k</i>
            </sup>
            . The target needs at least
            <i> P</i> − 1 + (1 − <i>Q</i>)
            <sup>
              <i>k</i>
            </sup>{" "}
            in corrections to cover the shortfall.
          </p>
          <p>
            Sort tokens by decreasing target-to-draft probability ratio and
            check each prefix, including the empty set. Put tokens with positive
            target mass and zero draft mass first. The largest shortfall is the
            minimum rejection probability. The fixed-width formula comes from{" "}
            <a href="https://arxiv.org/abs/2502.18779">Hu et al.</a> See also{" "}
            <a href={baliga}>Baliga, Xie and Byju, Theorem 23</a> and{" "}
            <a href={nowicki}>Nowicki and Eve</a>.
          </p>
          <p>
            For separate exactness, find the largest shortfall at each width and
            average those maxima. For pooled exactness, average the shortfalls
            for each set across widths first, then take the maximum. Subtract
            the result from one to get acceptance.
          </p>
        </details>

        <h2>What if we always get four drafts?</h2>
        <p>
          Now the two exactness requirements agree. A separate question remains.
          Which verifier accepts more often? Recursive rejection sampling (RRS)
          accepts as much of the first draft as the target allows, then updates
          the remaining target after each rejection. Calibrated K-SEQ can hold
          some probability back and apply the same test to all four drafts.
        </p>
        <p>
          On the same prompts, RRS averaged 79.90% and calibrated K-SEQ averaged
          83.73%, a gain of <strong>3.83 percentage points</strong>. The best
          possible verifier averaged 90.84%.
        </p>
        <PythiaExplorer fixed />
        <p>
          <a href={baliga}>Baliga, Xie and Byju</a> proved that calibrated K-SEQ
          accepts at least as often as RRS for a two-token vocabulary in
          Corollary 15. They left the general case open in Section 12. Our proof
          covers every finite vocabulary and any fixed number of independent
          draws from the same draft distribution at one position.
        </p>
        <p>
          The inequality holds <strong>for each token</strong>. For any token
          <i> x</i>, the probability of accepting a draft and returning <i>x</i>{" "}
          can only increase or stay the same. The two verifiers can still
          disagree on a particular list of proposals.
        </p>
        <details className={styles.method}>
          <summary>Why holding back works</summary>
          <p>
            Let <i>R</i>
            <sub>j</sub> be the probability that RRS rejects the first
            <i> j</i> proposals, starting at <i>R</i>
            <sub>0</sub> = 1. Add the first <i>k</i> values, through <i>R</i>
            <sub>k−1</sub>, to get <i>S</i>. For a token with target probability{" "}
            <i>p</i> and draft probability
            <i> q</i>, RRS accepts mass min(<i>p</i>, <i>S q</i>).
          </p>
          <p>
            As the running sum grows, the residual mass for each token falls
            linearly until it reaches zero, then stays flat. The total is
            convex. Its successive slopes show that the conditional chance of
            rejection never decreases after a failure.
          </p>
          <p>
            The <a href={study.pdf}>proof</a> uses those ordered rejection
            probabilities to show that the smallest valid K-SEQ parameter λ is
            at least <i>S</i> when the distributions overlap. K-SEQ accepts mass
            min(<i>p</i>, λ<i>q</i>), giving the comparison token by token. With
            disjoint supports, neither method can accept.
          </p>
        </details>
        <p>
          Can we use one K-SEQ parameter across widths? The comparison still
          holds on average if the chance of stopping at each count, given that
          we reached it, never decreases. A uniform choice among consecutive
          counts meets this condition.
        </p>
        <p>
          Gaps can break the guarantee. With equal odds of one or eight drafts,
          a fair target and draft probabilities of 10% and 90%, a single K-SEQ
          parameter calibrated across widths gives at most 70% acceptance. RRS
          gets about 70.43%. Calibrating separately at each width preserves the
          fixed-width guarantee. The proof covers neither sampling without
          replacement nor tree verification.
        </p>
        <h2>Paper and data</h2>
        <p>
          <Link href={publicationPath(study)}>{study.title}</Link>
        </p>
        <div className="study-resources">
          <a href={study.pdf} download>
            Paper (PDF)
          </a>
          {study.resources
            .filter(({ href }) => href.startsWith("/"))
            .map(({ label, href }) => (
              <a href={href} key={href} download>
                {label}
              </a>
            ))}
        </div>
        <p className="disclosure">
          The{" "}
          <a href={pythia} download>
            Pythia archive
          </a>{" "}
          includes the prompts, model probabilities and scripts for both
          comparisons. We used OpenAI Codex to help develop and check the
          mathematics, run the analysis and draft the paper and article. This
          preprint has not been peer reviewed.
        </p>
      </div>
    </article>
  );
}
