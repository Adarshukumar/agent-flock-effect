import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { REPO_URL, StarButton } from "./App";

const SECTIONS = [
  ["install", "Install", "01"],
  ["examples", "Examples", "02"],
  ["docs", "Docs", "03"],
] as const;

const CMD = "npm i agent-flock-effect";

function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1b3dff" />
      <path d="M9 6 L25 15.6 L17.9 17.4 L14 24.8 Z" fill="#fff" stroke="#0b0b0a" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

/** Scroll progress + floating command-bar nav + mobile sheet + back-to-top ring. Lives outside every <Swarm>. */
export default function Chrome() {
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const linksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setShown(window.scrollY > window.innerHeight * 0.85);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Which section owns the middle of the viewport.
  useEffect(() => {
    const pick = () => {
      const mid = window.innerHeight * 0.45;
      let cur = "";
      SECTIONS.forEach(([id]) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mid) cur = id;
      });
      setActive(cur);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    return () => window.removeEventListener("scroll", pick);
  }, []);

  // Slide the highlight pill under the active link.
  useLayoutEffect(() => {
    const root = linksRef.current;
    const el = root?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!root || !el) return setPill(null);
    setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [active, shown]);

  // Lock scroll + Esc while the mobile sheet is open.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [open]);

  const copy = () => {
    navigator.clipboard?.writeText(CMD).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const R = 20;
  const C = 2 * Math.PI * R;

  return (
    <>
      <div className="progress" aria-hidden="true">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>

      <header className={`bar ${shown ? "is-on" : ""}`}>
        <nav className="bar-in" aria-label="Primary">
          <a className="bar-logo" href="#top" onClick={(e) => { e.preventDefault(); toTop(); }} aria-label="Flock, back to top">
            <Logo />
            <span>flock</span>
          </a>

          <div className="bar-links" ref={linksRef}>
            {pill && <i className="bar-pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} />}
            {SECTIONS.map(([id, label, n]) => (
              <a key={id} data-id={id} href={`#${id}`} onClick={(e) => go(e, id)} className={active === id ? "is-active" : ""}>
                <small>{n}</small>
                {label}
              </a>
            ))}
          </div>

          <button type="button" className="bar-cmd" onClick={copy} aria-label="Copy install command">
            <b>$</b>
            <span>{CMD}</span>
            <i>{copied ? "copied ✓" : "copy"}</i>
          </button>

          <a className="bar-gh" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          <StarButton />

          <button type="button" className={`bar-burger ${open ? "is-open" : ""}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <i />
            <i />
          </button>
        </nav>
      </header>

      <div className={`sheet ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="sheet-in">
          <span className="sheet-k">Menu — Flock</span>
          {SECTIONS.map(([id, label, n], i) => (
            <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} style={{ transitionDelay: `${open ? 80 + i * 70 : 0}ms` }} tabIndex={open ? 0 : -1}>
              <small>({n})</small>
              {label}
              <span>→</span>
            </a>
          ))}
          <button type="button" className="sheet-cmd" onClick={copy} tabIndex={open ? 0 : -1}>
            <b>$</b> {CMD} <i>{copied ? "copied ✓" : "copy"}</i>
          </button>
          <div className="sheet-row">
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>GitHub ↗</a>
            <a href="https://www.npmjs.com/package/agent-flock-effect" target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>npm ↗</a>
          </div>
        </div>
      </div>

      <button type="button" className={`totop ${shown ? "is-on" : ""}`} aria-label="Scroll to top" onClick={toTop}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r={R} className="totop-track" />
          <circle cx="24" cy="24" r={R} className="totop-ring" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        </svg>
        <span>↑</span>
      </button>
    </>
  );
}

const WORDS = ["Every div deserves a crew", "Frames dragged by hand", "Text typed one letter at a time", "6kb gzip", "Zero dependencies", "MIT, free forever", "React · Next.js · Vite · Vanilla"];

/** Infinite ticker that sits between the interlude and the install section. */
export function Marquee() {
  const row = (
    <div className="marquee-row" aria-hidden="true">
      {WORDS.map((w) => (
        <span key={w}>
          {w}
          <svg viewBox="0 0 32 32" width="26" height="26">
            <path d="M9 6 L25 15.6 L17.9 17.4 L14 24.8 Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee-track">
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}
