import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

export function RouteViewport() {
  const location = useLocation()
  const navigation = useNavigationType()
  const current = useRef(null)
  const positions = useRef(new Map())
  const links = useRef(new Map())

  useLayoutEffect(() => {
    const original = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = original }
  }, [])

  useLayoutEffect(() => {
    const previous = current.current
    const { key, pathname, hash } = location
    current.current = { key, pathname, hash }
    const track = () => positions.current.set(key, window.scrollY)
    const saveLink = (event) => {
      const link = event.target instanceof Element && event.target.closest('a[href]')
      if (!link) return
      track()
      links.current.set(key, { href: link.getAttribute('href'), text: link.textContent.trim() })
    }
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('click', saveLink, true)

    const samePage = previous?.key !== key && previous?.pathname === pathname && previous.hash === hash
    const restore = navigation === 'POP' && positions.current.has(key) ? positions.current.get(key) : null
    const followHash = Boolean(hash) && restore === null
    const move = !samePage || (restore !== null && previous?.key !== key)
    const main = document.getElementById('main-content')
    let observer
    let frame
    let timer

    function stop() {
      observer?.disconnect()
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }

    function position() {
      const source = restore !== null && links.current.get(key)
      let destination = followHash ? document.getElementById(hash.slice(1)) : main.querySelector('h1')
      if (restore !== null) {
        window.scrollTo(0, restore)
        if (window.scrollY < restore - 1) return
        if (source) {
          const candidates = [...document.querySelectorAll('a[href]')].filter((entry) => entry.getAttribute('href') === source.href)
          const link = candidates.find((entry) => entry.textContent.trim() === source.text) ?? candidates[0]
          if (link) destination = link
        }
      } else if (followHash) {
        if (!destination) return
        destination.scrollIntoView()
      } else {
        window.scrollTo(0, 0)
        if (!destination) return
      }

      if (destination) {
        if (!destination.matches('a[href], button, input, select, textarea, [tabindex]')) destination.tabIndex = -1
        destination.focus({ preventScroll: true })
      }
      stop()
    }

    if (move && ((previous && previous.key !== key) || followHash || restore !== null)) {
      observer = new ResizeObserver(() => {
        window.cancelAnimationFrame(frame)
        frame = window.requestAnimationFrame(position)
      })
      observer.observe(main)
      frame = window.requestAnimationFrame(position)
      timer = window.setTimeout(stop, 3200)
      for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown']) window.addEventListener(event, stop, { passive: true })
    } else {
      track()
    }

    return () => {
      stop()
      window.removeEventListener('scroll', track)
      window.removeEventListener('click', saveLink, true)
      for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown']) window.removeEventListener(event, stop)
    }
  }, [location, navigation])

  return null
}
