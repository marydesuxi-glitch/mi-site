import StaticPage from "@/pages/StaticPage"
import css from "./merge/merge.css?raw"
import html from "./merge/merge.html?raw"
import { setupMerge } from "./merge/setupMerge"

export default function MergeCasePage() {
  return (
    <StaticPage
      title="Merge My Home — Maryna Ivanova"
      html={html}
      css={css}
      setup={setupMerge}
    />
  )
}
