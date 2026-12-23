import Link from "next/link";
import {
  publicationPath,
  publications,
  reify,
  reifyRuntime,
} from "@/lib/research";
import { uncede } from "@/lib/uncede";
import { InteractiveMark } from "./interactive-mark";
import { Fossil } from "./fossil";
import { Sculpture } from "./sculpture";
import { StudyList } from "./study-list";

function Experiments() {
  return (
    <section
      className="page-width latest"
      id="selected-research"
      aria-labelledby="interactive-heading"
    >
      <div className="latest-heading">
        <h2 id="interactive-heading">Interactive research</h2>
        <Link className="text-link" href="/research">
          All papers
        </Link>
      </div>
      <StudyList>
        {publications.map(
          (paper) =>
            paper.article && (
              <article key={paper.slug}>
                <Link
                  href={paper.article}
                  prefetch={false}
                  className="study-link"
                >
                  <div className="cover">
                    <img
                      src={publicationPath(paper) + "/cover.webp"}
                      width="1200"
                      height="720"
                      loading="lazy"
                      alt=""
                    />
                  </div>
                  <h3>{paper.archiveTitle ?? paper.title}</h3>
                </Link>
                <p>{paper.teaser ?? paper.summary}</p>
                <div className="link-pair">
                  <Link href={paper.article} prefetch={false}>
                    Read article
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
      <section className="page-width splash">
        <div className="intro">
          <h1>
            Independent
            <br /> <em>AI research.</em>
          </h1>
          <p>
            Based in Kathmandu, Nepal, we study how agents learn, test language
            models and build open tools for the web.
          </p>
          <div className="actions">
            <Link className="button" href="/research" prefetch={false}>
              Explore research
            </Link>
            <a href="#projects">
              Our projects
              <svg
                width="21"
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
            </a>
          </div>
        </div>
        <Fossil />
      </section>
      <Experiments />
      <div className="feature" id="projects">
        <section className="page-width split" id="reify">
          <Sculpture shape="reify" />
          <div>
            <h2>
              <Link href="/systems/reify">Reify</Link>
            </h2>
            <p>
              Reify turns website data and network traffic into typed tools for
              an agent&apos;s current task.
            </p>
            <p>
              In the December 11 test, Reify completed{" "}
              {reifyRuntime.scoredCalls.toLocaleString("en-US")} calls without
              errors. A formatting change cut median gateway CPU time by{" "}
              {reifyRuntime.cached.cpu.reductionPercent}% for large cached
              documents.
            </p>
            <div className="link-pair">
              <Link href="/systems/reify#quickstart">Try Reify</Link>
              <Link href="/research/reify/benchmarks">Benchmarks</Link>
              <Link href={publicationPath(reify)}>Read the paper</Link>
            </div>
          </div>
        </section>
        <section className="page-width split" id="uncede">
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
        <section className="page-width split" id="emend">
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
      <section className="page-width split lab-thesis">
        <InteractiveMark />
        <div>
          <h2>About the lab</h2>
          <p>
            Siddid Pandey, known online as{" "}
            <a href="https://github.com/qvost">qvost</a>, runs Shaligram Labs in
            Kathmandu, Nepal. The lab takes its name from the stones of the Kali
            Gandaki.
          </p>
          <p>
            We publish the code, test cases and measurements for our research,
            including the cases that failed.
          </p>
          <Link className="text-link" href="/manifesto">
            Read our manifesto
          </Link>
        </div>
      </section>
    </>
  );
}
