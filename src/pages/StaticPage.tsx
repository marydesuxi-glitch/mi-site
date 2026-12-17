import { useEffect, useRef } from "react"
import { useNavigate } from "react-router"

type StaticPageProps = {
  title: string
  html: string
  css: string
  /** Wires up the page's own interactions; returns a cleanup. */
  setup: (root: HTMLElement) => () => void
}

/**
 * Shows a page whose markup and styles live in plain .html / .css files next to it.
 * The styles exist only while the page is open, so pages never affect each other.
 */
export default function StaticPage({
  title,
  html,
  css,
  setup,
}: StaticPageProps) {
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = title
    const root = ref.current
    if (!root) return
    root.innerHTML = html
    const cleanup = setup(root)

    // "#index" is a place on this page; "#/case/…" is another page for the router.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      )
      const href = link?.getAttribute("href") ?? ""
      if (!href || event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      if (href.startsWith("#/")) {
        navigate(href.slice(1))
        return
      }
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      root
        .querySelector(href)
        ?.scrollIntoView({ behavior: calm ? "auto" : "smooth" })
    }
    root.addEventListener("click", onClick)
    return () => {
      root.removeEventListener("click", onClick)
      cleanup()
    }
  }, [title, html, setup, navigate])

  return (
    <>
      <style>{css}</style>
      <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  )
}
