import Link from "next/link";
import { LabMark } from "@/components/lab-mark";
import { ManifestoContract } from "@/components/manifesto-contract";
import { publicationPath, reify, reifyRuntime } from "@/lib/research";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Manifesto",
  description:
    "Shaligram Labs builds typed tools for web agents and publishes code, methods, measurements, and failed approaches. Read our research principles.",
  path: "/manifesto",
});

export default function Page() {
  return (
    <>
      <section className="manifesto-hero page-width">
        <h1 className="display">
          <span>Agents need</span> <em className="block">reliable tools.</em>
        </h1>
        <p className="lead">
          We build the interfaces that let agents use websites.
        </p>
        <nav className="manifesto-principles" aria-label="Manifesto principles">
          <a href="#working-interfaces">Try an interface</a>
          <a href="#measured-results">Inspect the evidence</a>
          <a href="#our-name">Our name</a>
        </nav>
        <div className="stone" aria-hidden="true">
          <LabMark />
        </div>
      </section>
      <article className="manifesto-body">
        <section id="working-interfaces">
          <h2>What can an agent call?</h2>
          <p>
            An agent searching a catalog needs to know which arguments the
            search accepts. A missing query or an invalid result limit should
            produce an error before the request reaches the site.
          </p>
          <p>
            We build small, typed interfaces that agents can inspect and use.
            Reify compiles those interfaces from website data and network
            traffic.
          </p>
          <ManifestoContract />
        </section>
        <section id="measured-results">
          <h2>How we test tools</h2>
          <p>
            A working tool must encode the URL, validate its inputs, and
            dispatch the request. These operations should follow explicit rules.
          </p>
          <p>
            We measure task completion alongside schema size and execution cost.
            We publish failed approaches so others can see which methods we
            abandoned and why.
          </p>
          <details className="manifesto-evidence">
            <summary>
              Inspect Reify&apos;s reported results{" "}
              <span aria-hidden="true">+</span>
            </summary>
            <div className="manifesto-evidence-content">
              <div className="metric-strip">
                {reify.metrics.map(({ value, label }) => (
                  <div key={label}>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <p className="note">
                The original paper measured task completion across 20 services.
                The profile mount time excludes startup and network calls. In a
                separate test on December 11, Reify completed{" "}
                {reifyRuntime.scoredCalls.toLocaleString("en-US")} scored calls
                without errors.
              </p>
              <div className="link-pair">
                <Link href="/research/reify/benchmarks#cached-title">
                  December 11 results
                </Link>
                <Link href="/research/reify/benchmarks">
                  December 13 results
                </Link>
                <Link href={publicationPath(reify) + "#evaluation"}>
                  Earlier evaluation
                </Link>
              </div>
            </div>
          </details>
        </section>
        <section id="our-name">
          <h2>Our name</h2>
          <p>
            Our name comes from the stones of Nepal&apos;s Kali Gandaki. We are
            an independent research venture in Kathmandu.
          </p>
          <p>
            Reify is our first system. It discovers data in websites, infers
            schemas, and exposes tools for an agent&apos;s current task. The
            paper and source code document its methods and limits.
          </p>
          <Link className="button" href="/research">
            Read the research
          </Link>
        </section>
      </article>
    </>
  );
}
