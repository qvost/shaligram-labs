import Link from "next/link";
import {
  publicationPath,
  publications,
  reify,
  reifyRuntime,
} from "@/lib/research";
import { uncede } from "@/lib/uncede";
import { study as branch, articleTitle } from "@/lib/mc-ucb";
import {
  articleTitle as scoreQuestion,
  study as scores,
} from "@/lib/pass-at-16";
import { BranchReplay } from "./branch-replay";
import { InteractiveMark } from "./interactive-mark";
import { Fossil } from "./fossil";
import { PaperCover } from "./paper-cover";
import { Sculpture } from "./sculpture";
import { StudyList } from "./study-list";

function Arrow() {
  return (
    <svg
      width="20"
      height="16"
      viewBox="0 0 21 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1 8h18m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Experiments() {
  return (
    <section
      className="page-width latest"
      id="selected-research"
      aria-labelledby="interactive-heading"
    >
      <div className="latest-heading">
        <h2 id="interactive-heading">
          Interactive <em>research</em>
        </h2>
        <Link className="more-link" href="/research">
          All papers <Arrow />
        </Link>
      </div>
      <StudyList>
        <article className="lead-study">
          <div>
            <Link className="study-link" href={branch.article} prefetch={false}>
              <h3>{articleTitle}</h3>
            </Link>
            <p>
              Both routes end at the same choice. One action pays a point, the
              other pays nothing. With Fresh gates, a separate coin flip at
              each step decides whether the learner explores.
            </p>
          </div>
          <BranchReplay />
          <div>
            <small>{branch.byline}</small>
            <div className="link-pair">
              <Link href={branch.article} prefetch={false}>
                Interactive article
              </Link>
              <Link href={publicationPath(branch)} prefetch={false}>
                View preprint
              </Link>
            </div>
          </div>
        </article>
        {publications.map(
          (paper) =>
            paper.slug !== branch.slug &&
            paper.article && (
              <article key={paper.slug} className="study-summary">
                <Link
                  href={paper.article}
                  prefetch={false}
                  className="study-link"
                >
                  <PaperCover
                    slug={paper.slug}
                    name={paper.name}
                    artwork={publicationPath(paper) + "/cover.webp"}
                  />
                  <h3>
                    {paper.slug === scores.slug
                      ? scoreQuestion
                      : (paper.archiveTitle ?? paper.title)}
                  </h3>
                </Link>
                <p>{paper.teaser ?? paper.summary}</p>
                <div className="link-pair">
                  <Link href={paper.article} prefetch={false}>
                    Interactive article
                  </Link>
                  <Link href={publicationPath(paper)} prefetch={false}>
                    View preprint
                  </Link>
                </div>
                {paper.byline && <small>{paper.byline}</small>}
              </article>
            ),
        )}
      </StudyList>
    </section>
  );
}

export function Home() {
  return (
    <>
      <section className="landscape">
        <div className="page-width splash">
          <div className="intro">
            <h1>
              Independent
              <br /> <em>AI research.</em>
            </h1>
            <p>
              We study how agents learn, test language models and build open
              web tools in Kathmandu, Nepal. Our name comes from the stones of
              the Kali Gandaki.
            </p>
            <div className="actions">
              <Link
                className="button"
                href="#selected-research"
                prefetch={false}
              >
                Explore research <Arrow />
              </Link>
              <Link href="#projects" prefetch={false}>
                Our projects
              </Link>
            </div>
          </div>
          <Fossil />
        </div>
      </section>
      <Experiments />
      <div className="projects" id="projects">
        <div className="spotlight">
          <img
            className="reify-wave"
            src="/reify-wave.webp"
            alt=""
            loading="lazy"
            width="1560"
            height="852"
          />
          <section className="page-width split" id="reify">
            <Sculpture shape="reify" />
            <div>
              <h2>
                <Link href="/systems/reify">Reify</Link>
              </h2>
              <p>
                Reify turns website data and network traffic into typed tools
                for an agent&apos;s current task.
              </p>
              <p>
                In the December 11 test, Reify completed{" "}
                {reifyRuntime.scoredCalls.toLocaleString("en-US")} calls without
                errors. A formatting change cut median gateway CPU time by{" "}
                {reifyRuntime.cached.cpu.reductionPercent}% for large cached
                documents.
              </p>
              <div className="link-pair">
                <Link className="button" href="/systems/reify#quickstart">
                  Try Reify <Arrow />
                </Link>
                <span>
                  <Link href="/research/reify/benchmarks#cached-title">
                    Benchmarks
                  </Link>
                  <Link href={publicationPath(reify)}>Read the paper</Link>
                </span>
              </div>
            </div>
          </section>
        </div>
        <div className="page-width more-projects">
          <section id="uncede">
            <Sculpture shape="uncede" />
            <div>
              <h2>
                <a href={uncede.site}>Uncede</a>
              </h2>
              <p>
                Uncede moves selected Notion databases to self-hosted Grist. It
                runs locally and checks how your data behaves after the move.
              </p>
              <p>
                Change a number in the demo to see whether a formula still
                calculates the right answer.
              </p>
              <div className="link-pair">
                <a href={uncede.site}>Visit Uncede</a>
                <a href={uncede.demo}>Try the demo</a>
                <a href={uncede.paper}>Read the paper</a>
              </div>
            </div>
          </section>
          <section id="emend">
            <Sculpture shape="emend" />
            <div>
              <h2>Emend</h2>
              <p>
                Emend is in development. We study whether a recurrent language
                model can update its memory after several deletions at a lower
                cost than rereading the remaining text.
              </p>
            </div>
          </section>
        </div>
      </div>
      <section className="page-width split lab-thesis">
        <InteractiveMark />
        <div>
          <h2>
            About <em>the lab</em>
          </h2>
          <p>
            Siddid Pandey, known online as{" "}
            <a href="https://github.com/qvost">qvost</a>, runs Shaligram Labs in
            Kathmandu, Nepal.
          </p>
          <p>
            We publish the code, test cases and measurements for our research,
            including the cases that failed.
          </p>
          <Link className="more-link" href="/manifesto">
            Read our manifesto <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}
