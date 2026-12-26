import Link from "next/link";
import { Strata } from "@/components/strata";
import styles from "./manifesto.module.css";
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
      <section className={`page-width ${styles.hero}`}>
        <div>
          <h1 className="display">
            <span>Agents need</span> <em className="block">reliable tools.</em>
          </h1>
          <p className="lead">
            We build the interfaces that let agents use websites.
          </p>
          <nav className="link-pair" aria-label="Manifesto principles">
            <a className="button" href="#working-interfaces">
              Try an interface
            </a>
            <a href="#measured-results">Inspect the evidence</a>
            <a href="#our-name">Our name</a>
          </nav>
        </div>
        <Strata />
      </section>
      <article className={styles.story}>
        <section
          id="working-interfaces"
          className={`page-width ${styles.demo}`}
        >
          <div>
            <h2>
              What can an agent <em>call?</em>
            </h2>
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
          </div>
          <ManifestoContract />
        </section>
        <section id="measured-results" className={styles.evidence}>
          <div className="page-width">
            <div className={styles.method}>
              <h2>
                How we <em>test tools</em>
              </h2>
              <div>
                <p>
                  A working tool must encode the URL, validate its inputs, and
                  dispatch the request. These operations should follow explicit
                  rules.
                </p>
                <p>
                  We measure task completion alongside schema size and execution
                  cost. We publish failed approaches so others can see which
                  methods we abandoned and why.
                </p>
              </div>
            </div>
            <h3>Reify&apos;s reported results</h3>
            <div className="metric-strip">
              {reify.metrics.map(({ value, label }) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <details className="manifesto-evidence">
              <summary>Methods and benchmarks</summary>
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
            </details>
          </div>
        </section>
        <section id="our-name" className={styles.name}>
          <div className="page-width">
            <h2>
              Our <em>name</em>
            </h2>
            <p>
              Our name comes from the stones of Nepal&apos;s Kali Gandaki. We
              are an independent research venture in Kathmandu.
            </p>
            <p>
              Reify is our first system. It discovers data in websites, infers
              schemas, and exposes tools for an agent&apos;s current task. The
              paper and source code document its methods and limits.
            </p>
            <Link className="button" href="/research">
              Read the research
            </Link>
          </div>
        </section>
      </article>
    </>
  );
}
