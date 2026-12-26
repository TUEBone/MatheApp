(() => {
  const release = Number(document.documentElement.dataset.release)
  let checking = false

  function busy() {
    const field = document.querySelector('#name')
    return document.hidden || (field && (field.matches(':focus') || field.value))
  }

  async function check() {
    if (checking || busy() || !/^https?:$/.test(location.protocol)) return
    checking = true
    try {
      const response = await fetch('./index.html?check=' + Date.now(), {cache:'no-store'})
      if (!response.ok) return
      const html = await response.text()
      const next = Number(html.match(/<html[^>]* data-release="(\d+)"/)?.[1])
      if (!(next > release) || busy()) return
      const url = new URL(location.href)
      if (url.searchParams.get('release') === String(next)) return
      url.searchParams.set('release', next)
      location.replace(url)
    } catch {
      // Bei Netzproblemen die offene Seite weiterverwenden.
    } finally {
      checking = false
    }
  }

  // pageshow und visibilitychange können dieselbe Rückkehr melden.
  let active = false
  function onVisibility() {
    if (document.hidden) {
      active = false
    } else if (!active) {
      active = true
      check()
    }
  }
  window.addEventListener('pageshow', onVisibility)
  window.addEventListener('pagehide', () => { active = false })
  document.addEventListener('visibilitychange', onVisibility)
})()
