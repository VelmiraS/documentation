// Adds title="..." support to fenced code blocks.
// Once https://github.com/vuejs/vitepress/pull/5007 is merged and VitePress is upgraded,
// this plugin can be removed in favour of the native [title] bracket syntax.
export function codeTitlePlugin(md: any) {
  const defaultFence = md.renderer.rules.fence!
  md.renderer.rules.fence = (tokens: any, idx: any, options: any, env: any, self: any) => {
    const token = tokens[idx]
    const info = token.info
    const titleMatch = info.match(/\btitle="([^"]*)"/)

    if (!titleMatch) {
      return defaultFence(tokens, idx, options, env, self)
    }

    console.log('[code-title] injecting title:', titleMatch[1])

    const title = titleMatch[1]
    token.info = info.replace(/\s*\btitle="[^"]*"/, '').trim()
    const rendered = defaultFence(tokens, idx, options, env, self)
    token.info = info

    return rendered.replace(
      /(<div class="language-[^"]*">)/,
      `$1<div class="vp-code-title">${title}</div>`
    )
  }
}
