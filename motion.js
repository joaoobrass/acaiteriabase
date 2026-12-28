(() => {
  if (window.acaiMotion) return
  const selector = '.stage h1 b, article > *, figure, .catalog h1, #empty, .tile, footer, [data-fade]'
  const lerp = 0.1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement
  const demo = new URLSearchParams(location.search).get('animacoes') === 'sim'
  const motionOff = () => reduced.matches && !demo
  if (demo) {
    root.classList.add('demo-motion')
    document.querySelectorAll('a[href$=".html"]').forEach(a => a.search = '?animacoes=sim')
  }
  const seen = new WeakSet()
  let observer, sizes, engine, events, library
  function loadLenis() {
    if (window.Lenis) return Promise.resolve(window.Lenis)
    return library ??= new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'lenis.min.js'
      script.onload = () => resolve(window.Lenis)
      script.onerror = reject
      document.head.append(script)
    })
  }
  function canScroll() {
    return events && !reduced.matches && !document.querySelector('dialog[open]') &&
      document.scrollingElement.scrollHeight > innerHeight + 1
  }
  async function syncScroll() {
    if (!canScroll()) {
      engine?.destroy()
      engine = null
      return
    }
    if (engine || root.classList.contains('lenis')) return
    try {
      const Lenis = await loadLenis()
      if (canScroll() && !engine && !root.classList.contains('lenis')) {
        engine = new Lenis({autoRaf:true, lerp, syncTouch:false, smoothKeyboard:false,
          anchors:false, allowNestedScroll:true, stopInertiaOnNavigate:true})
      }
    } catch { /* Native scrolling remains available. */ }
  }
  function refresh(parent = document) {
    parent.querySelectorAll(selector).forEach(el => {
      if (!seen.has(el)) observer?.observe(el)
    })
  }
  function stop() {
    document.querySelectorAll('.product.zoom').forEach(card => card.classList.remove('zoom'))
    events?.abort()
    events = null
    observer?.disconnect()
    observer = null
    sizes?.disconnect()
    engine?.destroy()
    engine = null
    root.classList.remove('intro-on')
    document.querySelectorAll('.enter').forEach(el => el.classList.remove('enter'))
  }
  function start() {
    if (events || motionOff() || !window.AbortController) return
    events = new AbortController()
    const opt = {signal:events.signal, capture:true}
    const reset = () => engine?.reset()
    for (const name of ['keydown','pointerdown','hashchange','popstate','focusin']) {
      window.addEventListener(name,reset,opt)
    }
    document.addEventListener('focusin', e => {
      root.classList.remove('intro-on')
      const el = e.target.closest(selector)
      if (el) { seen.add(el); el.classList.remove('enter') }
      syncScroll()
    },opt)
    document.addEventListener('close',syncScroll,opt)
    document.addEventListener('toggle',syncScroll,opt)
    document.addEventListener('animationend',e => {
      if (["appear","slideIn","footIn"].includes(e.animationName) && e.target.matches(".enter")) e.target.classList.remove('enter')
      if (e.animationName === 'fade') root.classList.remove('intro-on')
    },opt)
    if (window.ResizeObserver) {
      sizes = new ResizeObserver(syncScroll)
      sizes.observe(document.body)
    }
    window.addEventListener('resize',syncScroll,opt)
    syncScroll()
    if (!window.IntersectionObserver) return
    const intro = document.querySelector('#intro')
    const arriving = document.referrer && new URL(document.referrer).origin === location.origin
    let first = false
    if (intro && !intro.dataset.played && !location.hash) {
      const key = 'acai.intro.seen'
      first = !arriving
      for (const storage of ['localStorage', 'sessionStorage']) {
        try {
          first = !window[storage].getItem(key)
          window[storage].setItem(key, '1')
          break
        } catch { /* Use the next available storage or referrer. */ }
      }
    }
    const grid = document.querySelector('.catalog, #produto')
    if (grid) {
      const zoom = e => {
        const card = e.target.closest('.product')
        if (!card) return
        const active = e.pointerType === 'mouse' ? e.type === 'pointerover' : e.type === 'pointerdown'
        if (e.pointerType === 'mouse' && !['pointerover','pointerout'].includes(e.type)) return
        if (e.type === 'pointerout' && card.contains(e.relatedTarget)) return
        if (e.type === 'pointerdown' && e.pointerType !== 'mouse') card.setPointerCapture(e.pointerId)
        card.classList.toggle('zoom', active)
      }
      for (const type of ['pointerover','pointerout','pointerdown','pointerup','pointercancel','lostpointercapture']) {
        grid.addEventListener(type, zoom, opt)
      }
    }
    const introStart = performance.now()
    let initial = true
    observer = new IntersectionObserver(entries => {
      const crossing = initial && arriving && 'onpagereveal' in window
      initial = false
      let index = 0, slideIndex = 0
      for (const {target:el,isIntersecting,intersectionRatio} of entries) {
        if (!isIntersecting || !observer) continue
        // A sliver of a neighboring card can be visible before the carousel moves.
        if (el.matches('.slide,#related .tile') && intersectionRatio < .18) continue
        observer.unobserve(el)
        if (seen.has(el)) continue
        seen.add(el)
        if (motionOff() || el.matches(':focus-within,:target')) continue
        if (crossing && !el.matches('.tile,.slide,.base *,.band img[data-fade]')) continue
        const wait = root.classList.contains('intro-on') ? Math.max(0,(document.body.classList.contains("home")?600:1350)+introStart-performance.now()) : 0
        el.style.setProperty('--delay', (wait + (el.matches(".slide") ? slideIndex++ * 100 : Math.min(index++,3)*(el.matches(".tile") ? 55 : 25)))+'ms')
        el.classList.add('enter')
      }
    },{threshold:[0,.18]})
    refresh()
    if (first) { intro.dataset.played = "true"; root.classList.add("intro-on") }
  }
  function update() {
    if (motionOff()) stop()
    else try { start() } catch { stop() }
  }
  function destroy() {
    stop()
    reduced.removeEventListener('change',update)
    removeEventListener('pageshow',update)
    removeEventListener('pagehide',stop)
    delete window.acaiMotion
  }
  window.acaiMotion = {refresh,destroy}
  reduced.addEventListener('change',update)
  addEventListener('pageshow',update)
  addEventListener('pagehide',stop)
  update()
})()
