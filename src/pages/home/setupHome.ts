const ACCENT = "#3F3FE0"
const ACCENT_2 = "#2F6BFF"

/** The four rows of "Index of selected work". Empty href = the case is not ready yet. */
const PROJECTS = [
  {
    title: "More than AI Redesign",
    short: "AI Redesign",
    tags: "Mobile · AI tool",
    status: "Read case",
    href: "#/case/home-planner",
    lead: "Not another chat.",
    desc: "Five guided tools and natural language on one continuous canvas.",
  },
  {
    title: "Merge game",
    short: "Merge game",
    tags: "Mobile · Gamification",
    status: "Read case",
    href: "#/case/merge-my-home",
    lead: "Play as a retention lever.",
    desc: "Gameplay, progression and rewards designed end-to-end — players came back the next day twice as often as non-players.",
  },
  {
    title: "Building a New Web & AI Tools",
    short: "Web & AI Tools",
    tags: "Web · AI tools",
    status: "Coming soon",
    href: "",
    lead: "A small task that grew.",
    desc: "From refreshing a few landing pages to a full site and a web app for AI tools, from phone to desktop.",
  },
  {
    title: "Health Hub",
    short: "Health Hub",
    tags: "Own product · Mobile · Health",
    status: "In design",
    href: "",
    lead: "One place for a family’s health history.",
    desc: "My own product: from the data model to the first flows.",
  },
]

type Values = { [key: string]: unknown }

/** Fills the {{placeholders}} of home.html from the state and keeps them up to date. */
export function setupHome(root: HTMLElement) {
  const state = { active: 1, after: true, hero: 0, light: 0 }
  let timers: number[] = []

  const set = (patch: Partial<typeof state>) => {
    Object.assign(state, patch)
    draw()
  }
  const stopIntro = () => timers.forEach((timer) => window.clearTimeout(timer))
  const pickHero = (hero: number) => {
    stopIntro()
    if (state.hero !== hero) set({ hero })
  }

  const getValues = (): Values => {
    const { active, after, hero, light } = state
    const lightValues = (i: number) => ({
      on: String(i === light),
      off: String(i !== light),
      op: i === light ? 1 : 0,
      pick: () => set({ light: i }),
    })
    return {
      accent: ACCENT,
      accent2: ACCENT_2,
      grad: `linear-gradient(135deg, ${ACCENT} 0%, ${ACCENT_2} 100%)`,
      bloomOpacity: 1,
      panelBg: "rgba(255,255,255,.6)",
      projects: PROJECTS.map((project, i) => ({
        ...project,
        num: `0${i + 1}`,
        color: i === active ? ACCENT : "#0B0B12",
        numColor: i === active ? ACCENT : "#5E5E6C",
        statusColor: project.href ? ACCENT : "#5E5E6C",
        vis: i === active ? "visible" : "hidden",
        navColor: i === active ? ACCENT : "#4A4A58",
        pick: () => set({ active: i }),
      })),
      a0: active === 0,
      aGame: active === 1,
      a1: active === 2,
      a3: active === 3,
      activeTitle: PROJECTS[active].short,
      n0: hero === 0,
      n1: hero === 1,
      n2: hero === 2,
      on0: String(hero === 0),
      on1: String(hero === 1),
      on2: String(hero === 2),
      pick0: () => pickHero(0),
      pick1: () => pickHero(1),
      pick2: () => pickHero(2),
      afterOn: String(after),
      beforeOn: String(!after),
      afterVis: after ? "visible" : "hidden",
      beforeVis: after ? "hidden" : "visible",
      afterOp: after ? 1 : 0,
      beforeOp: after ? 0 : 1,
      afterBg: after ? "#0B0B12" : "transparent",
      afterFg: after ? "#FFFFFF" : "#4A4A58",
      beforeBg: after ? "transparent" : "#0B0B12",
      beforeFg: after ? "#4A4A58" : "#FFFFFF",
      showAfter: () => set({ after: true }),
      showBefore: () => set({ after: false }),
      l0: lightValues(0),
      l1: lightValues(1),
      l2: lightValues(2),
    }
  }

  let values = getValues()
  const get = (path: string) =>
    path.split(".").reduce<any>((value, key) => value[key], values)
  const fill = (text: string) =>
    text.replace(/\{\{([\w.]+)\}\}/g, (_, path: string) => {
      const value = get(path)
      if (value === undefined)
        throw new Error(`home.html: nothing to put into {{${path}}}`)
      return String(value)
    })
  const updates: Array<() => void> = []

  for (const element of root.querySelectorAll<HTMLElement>("*")) {
    for (const { name, value } of [...element.attributes]) {
      if (name === "data-if") {
        updates.push(() => {
          const display = get(value) ? "contents" : "none"
          if (element.style.display !== display) element.style.display = display
        })
      } else if (name === "data-href") {
        updates.push(() => {
          const href = fill(value)
          if (href) element.setAttribute("href", href)
          else element.setAttribute("aria-disabled", "true")
        })
      } else if (name.startsWith("data-on")) {
        element.addEventListener(name.slice(7), () => get(value)())
      } else if (value.includes("{{")) {
        let previous: string | undefined
        updates.push(() => {
          const next = fill(value)
          if (next !== previous) element.setAttribute(name, (previous = next))
        })
      }
    }
    for (const node of element.childNodes) {
      if (!(node instanceof Text) || !node.data.includes("{{")) continue
      const template = node.data
      updates.push(() => {
        const next = fill(template)
        if (node.data !== next) node.data = next
      })
    }
  }

  function draw() {
    values = getValues()
    updates.forEach((update) => update())
  }
  draw()

  // One introduction pass over the three phrases of the headline, then it rests.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    timers = [
      window.setTimeout(() => set({ hero: 1 }), 2600),
      window.setTimeout(() => set({ hero: 2 }), 5200),
    ]
  }
  return stopIntro
}
