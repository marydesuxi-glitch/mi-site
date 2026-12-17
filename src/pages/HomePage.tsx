import StaticPage from "@/pages/StaticPage"
import css from "./home/home.css?raw"
import html from "./home/home.html?raw"
import { setupHome } from "./home/setupHome"

export default function HomePage() {
  return (
    <StaticPage
      title="Mi — Product Designer"
      html={html}
      css={css}
      setup={setupHome}
    />
  )
}
