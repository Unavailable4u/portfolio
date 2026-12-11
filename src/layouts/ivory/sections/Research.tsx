import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { LuChevronLeft, LuChevronRight, LuGithub, LuLayers, LuMail, LuScrollText } from "react-icons/lu";
import { linkProps, researchCards } from "../content";
import type { ResearchCard } from "../content";

/** How long a card stays in front before the next one is peeled off. */
const AUTO_MS = 7000;
/** Must match the transition time of .rcard.is-leaving in ivory.css. */
const LEAVE_MS = 560;

function PaperClip() {
  return (
    <svg className="clip" viewBox="0 0 40 120" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M27 28v62a13 13 0 0 1-26 0V22a9 9 0 0 1 18 0v62a5 5 0 0 1-10 0V34" stroke="var(--gold-3)" strokeWidth="6" />
      <path d="M27 28v62a13 13 0 0 1-26 0V22a9 9 0 0 1 18 0v62a5 5 0 0 1-10 0V34" stroke="var(--gold-2)" strokeWidth="2.4" />
    </svg>
  );
}

function ActionIcon({ card }: { card: ResearchCard }) {
  if (card.main?.link.kind === "mail") return <LuMail aria-hidden="true" />;
  if (card.main?.link.kind === "paper") return <LuScrollText aria-hidden="true" />;
  return <LuGithub aria-hidden="true" />;
}

function Card({ card, full }: { card: ResearchCard; full: boolean }) {
  const { code, main } = card;
  return (
    <>
      <div className="rc-meta">
        <span>{card.eyebrow}</span>
        <span className="st">{card.status}</span>
      </div>
      <h3>{card.title}</h3>
      {card.authors ? (
        <p className="rc-by">
          {card.authors.map((author, i) => (
            <Fragment key={author}>
              {i > 0 && ", "}
              {author === card.highlightAuthor ? <strong>{author}</strong> : author}
            </Fragment>
          ))}
        </p>
      ) : (
        card.stack && <p className="rc-by">{card.stack}</p>
      )}
      <div className={`rc-body${full ? " full" : ""}`}>
        {card.summary.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {card.highlights.length > 0 && (
          <ul>
            {(full ? card.highlights : card.highlights.slice(0, 2)).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="rc-stats">
        {card.stats.slice(0, 3).map((stat) => (
          <div key={stat.label}>
            <b>{stat.value}</b>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
      <div className="kw">
        {card.keywords.map((keyword) => (
          <span key={keyword}>{keyword}</span>
        ))}
      </div>
      <div className="rc-foot">
        <p>{card.note}</p>
        <span className="pf-actions">
          {code && (
            <a className="btn sm" href={code.url} {...linkProps(code.url)}>
              <LuGithub aria-hidden="true" /> Code
            </a>
          )}
          {main && (
            <a className="btn sm" href={main.link.url} {...linkProps(main.link.url)}>
              <ActionIcon card={card} /> {main.cta}
            </a>
          )}
        </span>
      </div>
    </>
  );
}

function Research() {
  const cards = researchCards;
  const total = cards.length;
  const [front, setFront] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [held, setHeld] = useState(false);
  const [expanded, setExpanded] = useState(false);
  /** Bumped each time a card goes to the back, so it is drawn fresh there instead of sliding across the pile. */
  const [laps, setLaps] = useState<Record<string, number>>({});
  const timer = useRef<number | undefined>(undefined);

  const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const next = useCallback(() => {
    if (leaving || total < 2) return;
    setLeaving(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setLaps((l) => ({ ...l, [cards[front].id]: (l[cards[front].id] ?? 0) + 1 }));
      setFront((f) => (f + 1) % total);
      setLeaving(false);
    }, reduceMotion ? 0 : LEAVE_MS);
  }, [cards, front, leaving, reduceMotion, total]);

  const prev = () => {
    if (leaving) return;
    setFront((f) => (f - 1 + total) % total);
  };

  // Auto-shuffle, held while the pointer or keyboard focus is on the pile and while all cards are expanded.
  useEffect(() => {
    if (expanded || held || leaving || reduceMotion || total < 2) return;
    const id = window.setTimeout(next, AUTO_MS);
    return () => window.clearTimeout(id);
  }, [expanded, held, leaving, reduceMotion, total, next, front]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onPileClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    next();
  };
  const onPileKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  return (
    <section className="research" id="research">
      <div className="wrap">
        <div className="shead rv">
          <span className="label center">Research</span>
          <h2>
            Papers and <em>ongoing</em> research
          </h2>
          <p>{expanded ? "Every paper and research project, in full." : "Clipped together like a stack of papers. Hover to hold it, click to turn to the next one."}</p>
        </div>

        {!expanded && (
          <div className="rwrap">
            <div
              className="rpile"
              role="group"
              aria-roledescription="carousel"
              aria-label="Research papers and projects"
              onMouseEnter={() => setHeld(true)}
              onMouseLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
              onClick={onPileClick}
              onKeyDown={onPileKey}
            >
              {cards.map((card, i) => {
                const isLeaving = leaving && i === front;
                // While the front card peels away, the others already move up one place.
                const pos = (i - front - (leaving && i !== front ? 1 : 0) + total) % total;
                const place = isLeaving ? 0 : pos;
                const isFront = place === 0 && !isLeaving;
                return (
                  <article
                    key={`${card.id}-${laps[card.id] ?? 0}`}
                    className={`rcard paper${isLeaving ? " is-leaving" : ""}${isFront ? " is-front" : ""}`}
                    style={{ ["--p" as string]: Math.min(place, 3), ["--z" as string]: isLeaving ? total + 1 : total - place }}
                    aria-hidden={isFront ? undefined : true}
                    aria-label={isFront ? `${card.title}, ${i + 1} of ${total}` : undefined}
                    inert={!isFront}
                  >
                    <PaperClip />
                    <Card card={card} full={false} />
                  </article>
                );
              })}
            </div>

            <div className="rbar">
              <button type="button" className="rnav" onClick={prev} aria-label="Previous research">
                <LuChevronLeft aria-hidden="true" />
              </button>
              <div className="rdots" role="tablist" aria-label="Choose research">
                {cards.map((card, i) => (
                  <button
                    key={card.id}
                    type="button"
                    role="tab"
                    aria-selected={i === front}
                    aria-label={card.title.split(":")[0]}
                    className={i === front ? "on" : ""}
                    onClick={() => !leaving && setFront(i)}
                  />
                ))}
              </div>
              <button type="button" className="rnav" onClick={next} aria-label="Next research">
                <LuChevronRight aria-hidden="true" />
              </button>
            </div>
            <p className="rcount" aria-live="polite">
              {front + 1} of {total}
            </p>
          </div>
        )}

        {expanded && (
          <div className="rall">
            {cards.map((card) => (
              <article key={card.id} className="rcard paper rv in full">
                <Card card={card} full />
              </article>
            ))}
          </div>
        )}

        {total > 1 && (
          <div className="rmore">
            <button type="button" className="btn" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              <LuLayers aria-hidden="true" className="cmore-ic" />
              {expanded ? "Back to the stack" : `Show all ${total}`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Research;
