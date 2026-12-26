"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LabCursor } from "./lab-cursor";
import { RiverWordmark } from "./river-wordmark";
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
          <div className="footer-contact">
            <a className="footer-email" href="mailto:qvostwon@gmail.com">
              qvostwon<em>@gmail.com</em>
            </a>
            <span>
              <LabMark />
              Kathmandu, Nepal
            </span>
          </div>
          <nav aria-label="Footer">
            {navigation.map(([name, href]) => (
              <Link key={href} href={href} prefetch={false}>
                {name}
              </Link>
            ))}
          </nav>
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
              <a href="https://github.com/qvost/shaligram-labs">
                Source on GitHub
              </a>
            </li>
          </ul>
        </div>
        <div className="page-width footer-bottom">
          <span>© {new Date().getFullYear()} Shaligram Labs</span>
          <span>
            Designed &amp; built by{" "}
            <a
              href="https://github.com/qvost"
              target="_blank"
              rel="noopener noreferrer"
            >
              Siddid Pandey
            </a>
          </span>
        </div>
        <RiverWordmark />
      </footer>
      <LabCursor key={path} />
    </>
  );
}
