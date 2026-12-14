import Link from "next/link";
import { articleTitle, study, supplement } from "@/lib/pass-at-16";
import { publicationPath } from "@/lib/research";
import { labMetadata } from "@/lib/seo";
import { Opening, FailurePools, Forecasts } from "./experiments";
import "../../publication.css";

export const metadata = labMetadata({
  title: articleTitle,
  description: study.summary,
  path: study.article,
});

export default function Article() {
  return (
    <article className="study-article page-width">
      <div className="study-toplinks">
        <Link href="/research">All research</Link>
        <Link href={publicationPath(study)}>Read the paper</Link>
      </div>
      <Opening />
      <div className="article-copy">
        <p>
          Both tests ask 100 questions. Both draw from the same 5,000 math
          problems and the same recorded answers. Their scores average 92.99 out
          of 100. So why is a perfect score so much more likely on the second
          test?
        </p>
        <p>
          Suppose a shop sells four boxes of six pencils. How many pencils did
          it sell? Change four to seven and six to eight. You now have two
          variants of one template. A model that adds the two numbers could get
          both questions wrong for the same reason.
        </p>
        <p>
          We used{" "}
          <a href="https://github.com/Guang627/deff-eval/blob/b8dac4e8c894896c8bfc1748b7d6b9ce5caaba09/results/gsm_symbolic_qwen2.5-math-1.5b/counts.csv">
            Guang Qiu&apos;s public answer counts
          </a>{" "}
          for Qwen2.5-Math-1.5B-Instruct. Each problem has 64 recorded attempts.
          We draw 16 without replacement. One correct answer is enough to pass.
          That is what pass@16 measures here.
        </p>
        <p>
          Each test takes 40 problems from the first difficulty level and 30
          from each of the other two. Within a level we pick distinct templates,
          then draw variants separately for each one. A template counts once per
          level, even if two levels share a source.
        </p>
        <p>
          With all the counts we can calculate the standard deviation, a measure
          of how much scores vary from test to test.{" "}
          <a href="https://arxiv.org/abs/2611.33622">Qiu asked</a> how well we
          could predict that spread from a small preliminary test, called a
          pilot. The final test uses questions outside the pilot.
        </p>
        <p>
          Imagine two banks that agree on every pilot answer. On the final test
          the model always passes the first 70 questions. The other 30 come from
          the third level, P2. We can change the spread just by moving the
          failures around that pool.
        </p>
      </div>
      <FailurePools />
      <div className="article-copy">
        <p>
          Take the initial setting of{" "}
          <strong>40 failures and ten variants</strong>. We draw three rows and
          pick ten of the 20 variants in each. Both arrangements cost an average
          of 30 × 40/800 = 1.5 points.
        </p>
        <p>
          With <strong>one failure in each row</strong>, the chance of avoiding
          it is one in two. To score 100 we must avoid it in all three rows.
          That happens with probability ½ × ½ × ½ = <strong>12.5%</strong>.
          Drawing a failed problem costs one point. Even the worst draw costs
          only three points in total.
        </p>
        <p>
          With <strong>two full rows of failures</strong>, the chance of
          avoiding both rows is 38/40 × 37/39 × 36/38 = <strong>85.38%</strong>.
          Pick either row and we lose ten points at once.
        </p>
        <p>
          Now compare each test with one that asks a single variant per
          template. With ten variants the first pool has 0.725 times its
          original standard deviation. The second has 6.083 times its own. These
          are the two extremes possible under this sampling plan. Knowing the
          pilot answers and even the exact average of 98.5% cannot tell us which
          one to expect.
        </p>
        <h2>What can the pilot tell us?</h2>
        <p>
          Pick two problems at the same difficulty level. How often does the
          model pass both? Compare that probability for pairs from one template
          with the probability for pairs from different templates.
        </p>
        <p>
          The difference tells us how the variance, the square of the standard
          deviation, changes as we reuse templates. For a fixed pool, going from
          one to ten variants changes the variance nine times as much as going
          from one to two. The <a href={study.pdf + "#page=2"}>derivation</a>{" "}
          takes one page.
        </p>
        <p>
          We can estimate that change from pairs in the pilot. Some sources are
          twice as likely as others to enter the pilot. Each template in a level
          uses the same four variant numbers. We weight the pairs to reflect how
          often the test samples each kind of source and how often two templates
          get the same variant number.
        </p>
        <p>
          Repeat the random split and pilot draws and our estimate of the change
          in variance is right on average. How well does it work on a single
          split?
        </p>
        <h2>What happened on 20 splits</h2>
        <p>
          We replayed Qiu&apos;s 20 published splits. Each pilot used 160
          problems from 15 sources. That left 4,200 problems from other
          templates. We calculated the actual spread on this held-out pool and
          compared it with each forecast.
        </p>
        <p>
          For each split we divided the standard deviation at ten variants by
          the standard deviation at one. The median ratio was{" "}
          <strong>2.395</strong>. Qiu&apos;s median forecast was{" "}
          <strong>1.885</strong>. Our method uses the number correct in each set
          of 16 attempts. Its median forecast of <strong>2.072</strong> came
          closer to 2.395.
        </p>
        <p>
          But when we paired each forecast with its own target, our errors were
          larger. We divided each absolute error by its target, then took the
          median. Qiu&apos;s median error was <strong>21.97%</strong>. Ours was{" "}
          <strong>24.45%</strong>. On splits 4 and 6 we even predicted the wrong
          direction.
        </p>
        <Forecasts />
        <h2>What if we move 16 attempts?</h2>
        <p>
          The original pilot spends 16 attempts on each of 160 questions. Choose
          two different pilot questions at random. Skip one and use its 16
          attempts on the other. We now have 32 attempts on one question and 16
          on each of 158 others. The total stays at 2,560.
        </p>
        <p>
          With 32 attempts we can estimate how often a question would pass on
          two separate draws of 16. After adjusting for which questions we kept
          and which one got the extra attempts, we can estimate the{" "}
          <strong>variance itself</strong> without bias over repeated splits and
          pilot draws.
        </p>
        <p>
          That did little for the reliability of individual forecasts. On the 20
          published splits, the reallocated pilot had a median absolute relative
          error of <strong>18.34%</strong>, with six forecasts within 10%. This
          small sample is not enough to show reliable improvement.
        </p>
        <p>
          Across 10,000 additional source-split replays of the same bank, the
          median absolute relative errors were <strong>20.38%</strong> for the
          reallocated block, <strong>20.27%</strong> for the count method, and{" "}
          <strong>15.96%</strong> for Qiu&apos;s rule. We excluded undefined
          ratios from the medians. They numbered 31, 13, and 38, respectively.
          The forecasts were within 10% of their targets in 2,701, 2,625, and
          3,379 of 10,000 replays. The reallocation estimates variance without
          bias on average, but these results show no reliable improvement for an
          individual forecast.
        </p>
        <h2>Why a wider interval can still miss</h2>
        <p>
          Qiu used the pilot to widen a 95% confidence interval. With ten
          variants per template it covered the held-out average in{" "}
          <strong>75.98%</strong> of repeated tests, averaging equally over the
          20 published splits.
        </p>
        <p>
          At 100 out of 100 every observed result is a pass. The usual sample
          standard error is zero. Multiply it by any finite number and the
          interval still runs from 100% to 100%.
        </p>
        <p>
          Every held-out average was below 100%. Yet the chance of a perfect
          score ranged from 5.053% to 8.541%. Those perfect scores alone rule
          out 95% coverage on every one of these splits for any interval that
          collapses this way.
        </p>
        <p>
          The{" "}
          <a href={supplement} download>
            separate supplement
          </a>{" "}
          gives a conservative 95% equal-tail interval. After 100 passes from
          ten templates, it runs from 69.1503% to 100%.
        </p>
        <p>
          <strong>
            When you report a score, give the number of templates, the number of
            variants per template and how you drew them.
          </strong>{" "}
          A reader who sees only 100/100 cannot tell whether it was a
          one-in-thirteen event or a one-in-several-thousand event.
        </p>
        <h2>Reproduce the calculations</h2>
        <p>
          The <Link href={publicationPath(study)}>paper</Link> gives the proofs
          and the limits of both pilots. The study archive includes the counts,
          per-split forecasts, source notes and exact arithmetic checks. The
          supplement computes the score distributions independently.
        </p>
        <div className="study-resources">
          <a href={study.pdf}>Paper (PDF)</a>
          {study.resources.map((resource) => (
            <a key={resource.href} href={resource.href} download>
              {resource.label}
            </a>
          ))}
        </div>
        <p className="disclosure">
          Shaligram Labs used OpenAI Codex to develop and check the mathematics,
          write and run the analysis, and draft this article and the paper. The
          preprint has not been peer reviewed. We reused Qiu&apos;s MIT-licensed
          counts. We generated no new model answers. These odds describe tests
          drawn from this one recorded bank.
        </p>
      </div>
    </article>
  );
}
