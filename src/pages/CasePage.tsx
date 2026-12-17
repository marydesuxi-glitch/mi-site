import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import css from "./ai-redesign/ai-redesign.css?raw"

const IMG = `${import.meta.env.BASE_URL}img/ai-redesign/`

/** Blocks fade in and the small lines draw themselves when they come into view. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const watch = (selector: string, options: IntersectionObserverInit) => {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        }
      }, options)
      root.current
        ?.querySelectorAll(selector)
        .forEach((element) => observer.observe(element))
      return observer
    }
    const blocks = watch(".reveal", {
      threshold: 0.1,
      rootMargin: "0px 0px -40px 0px",
    })
    const lines = watch(".line", { threshold: 0.5 })
    return () => {
      blocks.disconnect()
      lines.disconnect()
    }
  }, [root])
}

/** Full text on desktop, the shorter version on tablet and phone. */
function Text({
  full,
  short,
}: {
  full: React.ReactNode
  short: React.ReactNode
}) {
  return (
    <>
      <span className="on-desktop">{full}</span>
      <span className="on-mobile">{short}</span>
    </>
  )
}

function Label({ number, children }: { number: string children: string }) {
  return (
    <div className="label reveal">
      <span className="label-number">{number}</span>
      <span className="line" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

const FACTS: [string, React.ReactNode][] = [
  ["Role", "Product Designer"],
  [
    "Status",
    <Text
      key="status"
      full="Built · Currently in testing"
      short="Built · Testing"
    />,
  ],
  ["Platform", "Home Planner App"],
]

const TOOLS = [
  {
    name: "Style",
    image: "style.webp",
    alt: "Style tool: interior style presets",
  },
  { name: "Color", image: "color.webp", alt: "Color tool: ready palettes" },
  { name: "Light", image: "light.webp", alt: "Light tool: time of day" },
  {
    name: "Clean",
    image: "clean.webp",
    alt: "Clean tool: empty or declutter the room",
  },
  {
    name: "Renovate",
    image: "renovate.webp",
    alt: "Renovate tool: walls, floor and ceiling",
  },
]

const SELECTION = [
  { name: "Brush", image: "brush.webp", alt: "Choosing the brush" },
  {
    name: "Drawing process",
    image: "drawing.webp",
    alt: "Painting over an area of the photo",
  },
  { name: "Selected", image: "selected.webp", alt: "The area is selected" },
  {
    name: "Done",
    image: "done.webp",
    alt: "Back in the editor with the area kept",
  },
]

const HARD = [
  {
    title: "One change, one generation",
    full: "Unlike a normal photo editor, nothing here updates instantly — every tweak is a fresh AI render, sometimes taking minutes.",
    short:
      "Unlike a normal photo editor, nothing here updates instantly — every tweak is a fresh AI render.",
  },
  {
    title: "Users shouldn't have to wait on screen",
    full: "People can leave mid-generation and come back later — generation runs in the background instead of blocking the workflow.",
    short:
      "People can leave mid-generation and come back later — generation runs in the background.",
  },
  {
    title: "Every result is a version, not a layer",
    full: "Since edits can't stack like in Photoshop, each generation is saved to the gallery with the prompt that produced it, so people can compare and pick up where they left off.",
    short:
      "Each generation is saved to the gallery with the prompt that produced it.",
  },
]

const PATTERNS = [
  ["AI Tools", "for common editing tasks"],
  ["Natural-Language Prompting", "for open-ended requests"],
  ["Visual Selection", "for localized changes"],
  ["Asynchronous Generation", "so AI doesn't block the workflow"],
  ["Version History", "so users can explore past results"],
]

function Tools() {
  const [active, setActive] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const followsClick = useRef(0)

  const pick = (index: number) => {
    setActive(index)
    const row = track.current
    if (!row) return
    const max = row.scrollWidth - row.clientWidth
    if (max <= 1) return
    // while the row travels to the picked tool, its scroll events must not change the choice
    followsClick.current = Date.now() + 700
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    row.scrollTo({
      left: (max * index) / (TOOLS.length - 1),
      behavior: calm ? "auto" : "smooth",
    })
  }

  const onScroll = () => {
    const row = track.current
    if (!row || Date.now() < followsClick.current) return
    const max = row.scrollWidth - row.clientWidth
    if (max > 1)
      setActive(Math.round((row.scrollLeft / max) * (TOOLS.length - 1)))
  }

  return (
    <>
      <div className="tabs reveal">
        {TOOLS.map((tool, i) => (
          <button
            key={tool.name}
            type="button"
            aria-pressed={i === active}
            onClick={() => pick(i)}
          >
            {tool.name}
          </button>
        ))}
      </div>
      <div className="screens" ref={track} onScroll={onScroll}>
        {TOOLS.map((tool, i) => (
          <div
            key={tool.name}
            className={`screen reveal reveal-${Math.min(i, 2)}`}
            data-active={i === active}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => pick(i)}
            />
            <img
              src={IMG + tool.image}
              alt={tool.alt}
              width={600}
              height={1266}
            />
          </div>
        ))}
      </div>
      <div className="progress" aria-hidden="true">
        <span style={{ left: `${active * 20}%` }} />
      </div>
    </>
  )
}

export default function CasePage() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  useEffect(() => {
    document.title = "AI Redesign — Maryna Ivanova"
  }, [])

  return (
    <div className="case" ref={root}>
      <style>{css}</style>

      <header>
        <Link to="/" className="logo">
          MI •
        </Link>
        <Link to="/">← All work</Link>
      </header>

      <main>
        <div className="hero">
          <div className="hero-phone">
            <img
              src={`${IMG}color.webp`}
              alt="AI Redesign editor: a room photo, palettes and Add prompt"
              width={600}
              height={1266}
            />
          </div>
          <img
            className="hero-devices"
            src={`${IMG}devices-hero.webp`}
            alt="Two phones: style presets and a finished 4K result"
            width={1800}
            height={1159}
          />
          <span className="hero-tag">AI Tool · AI Redesign</span>
        </div>

        <section className="intro">
          <div className="intro-title reveal">
            <h1>
              Teaching an AI to <span className="serif">edit rooms</span>, not
              just talk about them
            </h1>
            <a
              className="pill btn"
              href="https://share.icandesign.app/"
              target="_blank"
              rel="noreferrer"
            >
              Home Planner.app ↗
            </a>
          </div>
          <dl className="facts reveal reveal-1">
            {FACTS.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <Label number="01">The task</Label>
          <p className="lead reveal reveal-1">
            The initial brief was to create a non-step-by-step AI editing
            experience.{" "}
            <span className="own-line">
              One possible direction was an AI chat.
            </span>
          </p>
        </section>

        <section className="dark">
          <Label number="02">The challenge</Label>
          <h2 className="reveal reveal-1">
            But I questioned whether another standalone chat was the right
            solution:
          </h2>
          <p className="reveal reveal-2">
            If people can already ask ChatGPT for design advice, <em>why</em>{" "}
            build another AI chat inside Home Planner? The real opportunity
            wasn't conversation — it was an AI that understands the exact room a
            user is working on, and can change it directly.
          </p>
          <div className="what-if">
            <p className="what-if-title reveal reveal-1">
              What if AI worked more like a photo editor — one continuous space,
              not a single linear conversation?
            </p>
            <p className="ps reveal">
              P.S. This changed how I approached history, navigation and waiting
              states.
            </p>
          </div>
        </section>

        <section>
          <Label number="03">Approach</Label>
          <h2 className="reveal reveal-1">
            Five tools. One continuous canvas.
          </h2>
          <p className="reveal reveal-2">
            Style, Color, Light, Clean, and Renovate each turn a common editing
            task into a single tap — select, generate — instead of a prompt
            someone has to compose.
            <span className="on-desktop">
              {" "}
              For anything else, Add prompt keeps the door open. Guided tools
              for predictable tasks. Natural language for everything else.
            </span>
          </p>
          <Tools />
        </section>

        <section className="dark">
          <Label number="04">Editing with visual context</Label>
          <h2 className="reveal reveal-1">
            Sometimes showing is easier than describing
          </h2>
          <p className="reveal reveal-2">
            <Text
              full="For localized changes, users select the area they want AI to work on directly on the image — select an area, choose an action, Generate. This gives AI visual context without requiring a prompt that explains where the change should happen, making the interaction feel less like talking to a chatbot and more like working with an editing tool."
              short="Users select the area they want AI to work on directly on the image — select an area, choose an action, Generate."
            />
          </p>
          <ol className="steps">
            {SELECTION.map((step, i) => (
              <li key={step.name} className={`reveal reveal-${Math.min(i, 2)}`}>
                <img
                  className="grows"
                  src={IMG + step.image}
                  alt={step.alt}
                  width={600}
                  height={1266}
                />
                <span>{step.name}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="hard">
          <div className="hard-text">
            <Label number="05">What made it hard</Label>
            <h2 className="reveal reveal-1">
              Designing for a tool that never responds instantly
            </h2>
            <p className="reveal reveal-2">
              The PM defined the AI tools, prompts, and naming. My
              responsibility was page architecture, UX, and visual design
              <Text
                full=" — turning that functionality into a coherent web product."
                short="."
              />
            </p>
            <ol>
              {HARD.map((item, i) => (
                <li key={item.title} className={`reveal reveal-${i}`}>
                  <span className="number">0{i + 1}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>
                      <Text full={item.full} short={item.short} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="hard-images">
            <img
              className="grows"
              src={`${IMG}waiting.webp`}
              alt="Creating an image: feel free to leave, we'll notify you"
              width={600}
              height={1266}
            />
            <img
              className="grows"
              src={`${IMG}gallery.webp`}
              alt="Gallery with one design still in rendering"
              width={600}
              height={1266}
            />
          </div>
        </section>

        <section>
          <Label number="06">The final experience</Label>
          <h2 className="reveal reveal-1">
            A continuous AI workspace for interior design
          </h2>
          <p className="reveal reveal-2">
            Together, these patterns turn AI Redesign from a single "change the
            style" feature into a more flexible AI-powered editing experience.
          </p>
          <ul className="patterns">
            {PATTERNS.map(([name, text], i) => (
              <li key={name} className={`reveal reveal-${Math.min(i, 3)}`}>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="outcome">
          <div>
            <Label number="07">Outcome</Label>
            <p className="outcome-text reveal reveal-1">
              I initiated the concept and designed the initial UX and visual
              direction. The product was later refined and extended in
              collaboration with another designer — development is complete and
              it's currently in testing.
            </p>
            <p className="ps reveal reveal-2">Built · Currently in testing</p>
          </div>
          <div className="reveal reveal-1">
            <img
              className="grows"
              src={`${IMG}devices-outcome.webp`}
              alt="AI Redesign on a tablet and a laptop"
              width={1400}
              height={850}
            />
          </div>
        </section>

        <footer>
          <Link to="/">← All work</Link>
          <a href="mailto:mary.des.uxi@gmail.com">mary.des.uxi@gmail.com</a>
        </footer>
      </main>
    </div>
  )
}
