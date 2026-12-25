"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LabCursor } from "./lab-cursor";
import { LabMark } from "./lab-mark";
import { uncede } from "@/lib/uncede";

const navigation = [
  ["Research", "/research"],
  ["Reify", "/systems/reify"],
  ["Uncede", uncede.site],
  ["Manifesto", "/manifesto"],
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="masthead page-width">
        <Link
          className="brand"
          href="/"
          aria-label="Shaligram Labs home"
          prefetch={false}
        >
          <LabMark />
          <span>Shaligram Labs</span>
        </Link>
        <nav aria-label="Main">
          {navigation.map(([name, href]) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              aria-current={
                path === href
                  ? "page"
                  : path.startsWith(href + "/")
                    ? "location"
                    : undefined
              }
            >
              {name}
            </Link>
          ))}
        </nav>
        <a className="contact-link" href="#contact">
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.45"
            aria-hidden="true"
          >
            <rect x="1.75" y="3.75" width="16.5" height="12.5" rx="2.5" />
            <path d="m2.5 5 6.3 5.3a1.85 1.85 0 0 0 2.4 0L17.5 5" />
          </svg>
          Contact
        </a>
      </header>
      <main id="main">{children}</main>
      <footer id="contact">
        <div className="page-width footer-top">
          <div className="footer-credit">
            <span className="muted">Designed &amp; built by</span>
            <a
              className="footer-author"
              href="https://github.com/qvost"
              target="_blank"
              rel="noopener noreferrer"
            >
              qvost<span>Siddid Pandey</span>
            </a>
            <span className="muted">Kathmandu, Nepal</span>
          </div>
          <ul className="footer-connections" aria-label="Connect with qvost">
            <li>
              <a
                href="https://github.com/qvost"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <span>@qvost</span>
              </a>
            </li>
            <li>
              <a
                href="https://linkedin.com/in/qvost"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <span>/in/qvost</span>
              </a>
            </li>
            <li>
              <a
                href="https://x.com/qvostlost"
                target="_blank"
                rel="noopener noreferrer"
              >
                X <span>@qvostlost</span>
              </a>
            </li>
            <li>
              <a href="mailto:qvostwon@gmail.com">
                Email <span>qvostwon@gmail.com</span>
              </a>
            </li>
          </ul>
        </div>
        <div className="page-width footer-bottom">
          <span>© {new Date().getFullYear()} Shaligram Labs</span>
          <a href="https://github.com/qvost/shaligram-labs">Source on GitHub</a>
        </div>
        <Link
          className="footer-logo"
          href="/"
          aria-label="Shaligram Labs home"
          prefetch={false}
        >
          Shaligram <em>Labs</em>
          <img
            src="/shaligram-stones.webp"
            loading="lazy"
            width="2200"
            height="630"
            alt=""
          />
        </Link>
      </footer>
      <LabCursor key={path} />
    </>
  );
}
