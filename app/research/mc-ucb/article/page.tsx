import Link from "next/link";
import { articleTitle, dong, study } from "@/lib/mc-ucb";
import { publicationPath } from "@/lib/research";
import { labMetadata } from "@/lib/seo";
import { Explorer, Replay } from "./experiments";
import "../../publication.css";

const base = labMetadata({
  title: articleTitle,
  description:
    "Monte Carlo UCB earned 1 in 19,990 of 20,000 episodes. On the ten detours it always earned zero. Replay the mistakes and compare exploration rules across 13 environments.",
  path: study.article,
});

const image = {
  url: publicationPath(study) + "/share.png",
  width: 1200,
  height: 630,
  alt: "MC-UCB made ten mistakes in 20,000 episodes. All ten happened on the detour, even though either route could earn 1.",
};

export const metadata = {
  ...base,
  authors: null,
  creator: null,
  openGraph: { ...base.openGraph, authors: [], images: [image] },
  twitter: { ...base.twitter, card: "summary_large_image", images: [image] },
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
            Go straight or take a detour. Both routes are free and end at the
            same choice. Action 0 pays one point. Action 1 pays nothing.
          </p>
          <p>
            In 20,000 tries, Monte Carlo UCB earned 19,990 points. It took the
            detour ten times. Every time, it chose action 1 at the end.
          </p>
          <p>
            Select <strong>First mistake</strong> and step through the run. Then
            switch to <strong>Fresh gates</strong>. The learner still makes ten
            mistakes. How often does the detour pay off this time?
          </p>
          <p className="byline">
            {study.byline} ·{" "}
            <time dateTime="2026-12-14">{study.preprintDate}</time>
          </p>
        </div>
        <Replay />
      </div>
      <div className="article-copy">
        <p>
          Monte Carlo UCB values a move by averaging the returns it earned after
          taking it. In the original run, the direct route earned 19,990 points
          in 19,990 tries. The estimate for the detour was{" "}
          <strong>zero divided by ten</strong>. Yet either route is worth one
          point if you make the best choice at the end.
        </p>
        <h2>Two decisions with the same history</h2>
        <p>
          Number the first moves too. Action 0 goes straight to the final
          choice. Action 1 adds an extra stop where both moves pay zero and lead
          to that same choice. The learner visits the start and the final state
          exactly once per episode.
        </p>
        <p>
          The replay follows Algorithm 2 of{" "}
          <a href={dong}>Dong, Wang and Ross</a>. The learner freezes its
          estimates during each episode. For each state and action pair, it
          records the return from the first time it tried that action there in
          the episode. Untried actions take priority.
        </p>
        <p>
          In the first episode the learner picks 0 at both states. It gets one
          point. After the episode, each state records one trial of action 0
          with a return of one. In the second episode, both still have an
          untried action. The learner picks 1 at both and records a zero for
          each.
        </p>
        <p>
          From then on, each state ranks its actions by the same upper
          confidence bound, or UCB. In this run the score is the mean return
          plus √(ln <i>N</i> / <i>k</i>). Of the <i>N</i> visits to that state,
          the learner tried this action <i>k</i> times. An action tried less
          often gets a larger bonus.
        </p>
        <p>
          Both states have the same counts and means. They break ties the same
          way. So the learner picks the same action number at both, gives both
          the same return, and starts the next episode with identical tables
          again.
        </p>
        <p>
          The next detours come at episodes 11, 36 and 93. The tenth comes at
          13,215. Theorem 2 shows that the learner keeps trying the detour
          forever, at most 1 + ln <i>n</i> times in the first <i>n</i> episodes
          with this bonus. Every new detour still earns zero.
        </p>
        <h2>Which returns go into the average?</h2>
        <p>
          Remove the extra stop so both moves lead straight to the final choice.
          The learner still pairs action 1 at the start with action 1 at the
          end. The mean reward at the final state approaches one. Look only at
          visits after the first move was 1 and the mean stays at zero.
        </p>
        <p>
          That distinction matters for the proof of Theorem 1 in{" "}
          <a href={dong}>Dong, Wang and Ross, version 2</a>. On page 6, just
          before equation (3), the proof uses the overall mean at the next state
          for the visits that follow a particular action. The two-step example
          gives different limits. Put the extra stop back and its state estimate
          is also wrong. The learner only visits it on detours.
        </p>
        <p>
          Proposition 8 of the draft gives a way to check the estimate. After
          each trial of a move, add up how much each later choice costs relative
          to the best action at that state, assuming optimal play afterward. A
          detour always carries one point of later loss. Going straight carries
          none.
        </p>
        <p>
          For a move sampled infinitely often, the estimate converges to its
          optimal value exactly when the mean of these later losses tends to
          zero over its trials. The result assumes bounded rewards, complete
          episodes and uniform transience. That last condition means there is a
          fixed number of steps within which every policy has at least some
          common positive chance of finishing, whatever the history.
        </p>
        <h2>Let the last choice explore on its own</h2>
        <p>
          At each decision, flip an independent coin, even when returning to a
          state in the same episode. Heads opens the gate and the learner uses
          UCB. On tails it picks the action with the highest estimated return.
          This is the greedy choice. Keep the table fixed during the episode and
          update it afterward, just as before. Now the learner can explore at
          the start and take the best known action at the end.
        </p>
        <p>
          The gate opens with probability 1 / ln(<i>e</i> + <i>N</i>), where{" "}
          <i>N</i> counts the updates at that state. As the count grows,
          exploration becomes rarer. In the replay, six of the ten mistakes now
          follow detours. The learner also sees{" "}
          <strong>17,651 successful detours</strong>. Its estimate rises to
          17,651 / 17,657, about 0.9997.
        </p>
        <p>
          Theorem 10 and its corollaries establish convergence for finite
          acyclic models with bounded rewards and complete episodes. They also
          cover uniformly transient models with cycles that pass the test in
          equation (10). The test removes actions that cannot be optimal even
          under a pessimistic estimate of the alternatives. The proof requires
          the test to rule out every suboptimal action.
        </p>
      </div>
      <div className="experiment">
        <div className="experiment-copy">
          <h2>What changed after 20,000 episodes?</h2>
          <p>
            In <strong>Branch</strong>, the largest action error averaged 1 for
            MC-UCB and 0.0033 for Gate across 12 seeds. Switch to{" "}
            <strong>Start loss</strong>. Both learned policies earn the full
            point from the start. Going straight works perfectly.
          </p>
          <p>
            Try <strong>Twins</strong> and compare start loss with worst loss.
            The greedy policy loses half a point at a reachable state where its
            estimates tie. Starting every evaluation at the first state hides
            that error.
          </p>
          <p>
            Gate uses the fresh coin from the replay. Uniform picks a random
            action when the gate opens. TD follows the original exploration rule
            and averages the immediate reward plus the best estimated value at
            the next state.
          </p>
          <p>
            In <strong>Leaky</strong>, Gate still has a larger mean action error
            than MC-UCB at 20,000 episodes. The convergence result gives no
            deadline for one method to outperform another.
          </p>
        </div>
        <Explorer />
      </div>
      <div className="article-copy">
        <h2>What if we stop after 16 steps?</h2>
        <p>
          In <strong>Trap</strong>, you can pay one point to exit or pay 1/32 to
          try a loop. Each loop ends the episode with probability 1/64. Always
          looping takes 64 steps on average and costs two points. Exiting
          immediately is better.
        </p>
        <p>
          Stop training episodes at 16 steps and count the remaining cost as
          zero. Even 16 loops now cost only half a point in the training data.
          MC-UCB tries the exit first and records a cost of one. The loop always
          looks cheaper. Evaluate the greedy policy without a cutoff and it
          loses a full point from the start.
        </p>
        <p>
          Both MC-UCB and Gate made that mistake on all 12 seeds. Compare{" "}
          <strong>Uncapped</strong> with the same costs and probabilities.
          Letting each episode finish changes the returns the learner gets to
          average.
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
              <a key={href} href={href} download>
                {label}
              </a>
            ))}
        </div>
        <p className="disclosure">
          The archive contains 624 runs across 13 environments and 72 extra runs
          with randomized choices in Noisy branch and Offset. The replay uses
          seed 0. The supplement gives a separate example where the learner
          strictly prefers the worse action at a reachable state. The
          AI-generated draft and supplement await independent review.
        </p>
      </div>
    </article>
  );
}
