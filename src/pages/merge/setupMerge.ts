const CAPTIONS = [
  ["Before", "The house as Emma finds it"],
  ["Stage 1 · Cleaning", "The cobwebs are gone"],
  ["Stage 2 · Renovation", "The fireplace works again"],
  ["Stage 2 · Renovation", "New floor"],
  ["Stage 2 · Renovation", "New walls"],
  ["Stage 3 · Furniture", "The sofa from the basement"],
  ["Stage 3 · Furniture", "Armchairs and a table"],
  ["Stage 3 · Furniture", "The rug"],
  ["Stage 3 · Furniture", "Side tables"],
  ["Stage 3 · Furniture", "Lamps"],
  ["Finished", "The living room is done"],
]

export function setupMerge(root: HTMLElement) {
  const all = <T extends HTMLElement>(selector: string) => [
    ...root.querySelectorAll<T>(selector),
  ]

  // "Ten quests, one living room": the slider and the stage buttons
  const rooms = all<HTMLImageElement>(".rm")
  const stages = all<HTMLButtonElement>("[data-from]")
  const range = root.querySelector<HTMLInputElement>("#range")
  const stageLabel = root.querySelector("#day")
  const caption = root.querySelector("#cap")

  const showRoom = (step: number) => {
    if (!range || !stageLabel || !caption) return
    range.value = String(step)
    ;[stageLabel.textContent, caption.textContent] = CAPTIONS[step]
    rooms.forEach((room, i) => {
      room.style.opacity = i <= step ? "1" : "0"
      room.alt = i === step ? CAPTIONS[i][1] : ""
    })
    stages.forEach((button) => {
      const on =
        step >= Number(button.dataset.from) && step <= Number(button.dataset.to)
      button.setAttribute("aria-pressed", String(on))
      button.style.background = on ? "#0B0B12" : "#F1F2F6"
      button.style.color = on ? "#FFFFFF" : "#3D3D4A"
    })
  }
  range?.addEventListener("input", () => showRoom(Number(range.value)))
  stages.forEach((button) =>
    button.addEventListener("click", () =>
      showRoom(Number(button.dataset.from)),
    ),
  )

  // Swipeable rows on the phone: caption and dots follow the visible card
  for (const track of all("[data-swipe]")) {
    const key = track.dataset.swipe
    const captions = all(`[data-${key}-cap]`)
    const dots = all(`[data-${key}-dot]`)
    const [dotOn, dotOff] =
      key === "loop"
        ? ["#FFFFFF", "rgba(255,255,255,.45)"]
        : ["#0B0B12", "#CFD2DF"]
    track.addEventListener(
      "scroll",
      () => {
        const max = track.scrollWidth - track.clientWidth
        if (max <= 0) return
        const last = captions.length - 1
        const current = Math.max(
          0,
          Math.min(last, Math.round((track.scrollLeft / max) * last)),
        )
        captions.forEach(
          (item, i) =>
            (item.style.visibility = i === current ? "visible" : "hidden"),
        )
        dots.forEach((dot, i) => {
          dot.style.width = i === current ? "24px" : "8px"
          dot.style.background = i === current ? dotOn : dotOff
        })
      },
      { passive: true },
    )
  }

  return () => {}
}
