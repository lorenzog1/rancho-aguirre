import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import logoSrc from '@/imports/IMG_8934.PNG'
import videoSrc from '@/imports/RanchoAguirre__1___1_.mp4'
import shopMenSrc from '@/imports/SHOPMEN.JPG'
import shopWomenSrc from '@/imports/SHOPWOMEN.jpg'

// Downscaled/compressed copies (originals are 4000x6000, several MB each —
// far too large for a ~130px hover thumbnail, and were the cause of the
// preview image loading in noticeably late).
import leatherBootM from '@/imports/Leather_Boot__M__thumb.JPG'
import leatherBootF from '@/imports/Leather_Boot__F__thumb.jpg'
import ostrichBootM from '@/imports/Ostrich_Boot__M__thumb.JPG'
import ostrichBootF from '@/imports/Ostrich_Boot__F__thumb.JPG'
import pythonBootM from '@/imports/Python_Boot__M__thumb.JPG'
import pythonBootF from '@/imports/Python_Boot__F__thumb.jpg'

type Product = { name: string; img: string }

const MENS: Product[] = [
  { name: 'Leather Boot', img: leatherBootM },
  { name: 'Ostrich Boot', img: ostrichBootM },
  { name: 'Python Boot', img: pythonBootM },
]

const WOMENS: Product[] = [
  { name: 'Leather Boot', img: leatherBootF },
  { name: 'Ostrich Boot', img: ostrichBootF },
  { name: 'Python Boot', img: pythonBootF },
]

const NAV_STATIC = ['GALLERY', 'INFO', 'ABOUT'] as const
const NAV_V_PADDING = '8px'
const CATEGORIES = ['BOOTS'] as const

export default function App() {
  const [openMenu, setOpenMenu] = useState<'MEN' | 'WOMEN' | null>(null)
  // Mirrors openMenu but only clears once the drawer has fully animated
  // closed, so the BOOTS/types/image content doesn't vanish out from under
  // the still-shrinking box.
  const [displayMenu, setDisplayMenu] = useState<'MEN' | 'WOMEN' | null>(null)
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null)
  const [hoveredProduct, setHoveredProduct] = useState<Product | null>(null)
  // Mirrors hoveredProduct but only clears once the image box has fully
  // animated closed, so the picture fades out instead of vanishing the
  // instant you hover off — same pattern as displayMenu above.
  const [displayProduct, setDisplayProduct] = useState<Product | null>(null)
  const [hoveredNav, setHoveredNav] = useState<string | null>(null)
  const [imgVisible, setImgVisible] = useState(true)
  const navRowRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const drawerContentRef = useRef<HTMLDivElement>(null)
  const typesRef = useRef<HTMLDivElement>(null)
  const imageBoxRef = useRef<HTMLDivElement>(null)

  const products = displayMenu === 'MEN' ? MENS : displayMenu === 'WOMEN' ? WOMENS : []
  const imageVisible = !!(hoveredCategory && hoveredProduct)

  function handleNavEnter(label: 'MEN' | 'WOMEN') {
    setOpenMenu(label)
    setDisplayMenu(label)
    setHoveredCategory(null)
    setHoveredProduct(null)
  }

  function handleMenuLeave() {
    setOpenMenu(null)
  }

  function handleCategoryEnter(category: string) {
    setHoveredCategory(category)
    setHoveredProduct(null)
  }

  useEffect(() => {
    // Warms the browser's image cache for every type in this menu as soon
    // as it opens, so by the time a name is actually hovered the picture is
    // already loaded instead of fetching on demand.
    products.forEach((p) => {
      const img = new Image()
      img.src = p.img
    })
  }, [products])

  useEffect(() => {
    setImgVisible(false)
    const t = setTimeout(() => setImgVisible(true), 20)
    return () => clearTimeout(t)
  }, [hoveredProduct?.img])

  useEffect(() => {
    if (!drawerRef.current) return

    // The nav row's white background and the drawer's height are animated
    // together in this same effect (identical duration/ease, same start
    // tick) so the two white boxes appear to arrive as one piece instead of
    // the nav flashing white ahead of the drawer catching up.
    if (openMenu) {
      const target = drawerContentRef.current?.offsetHeight ?? 0
      gsap.to(drawerRef.current, {
        height: target,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true,
      })
      if (navRowRef.current) {
        gsap.to(navRowRef.current, {
          backgroundColor: '#ffffff',
          duration: 0.5,
          ease: 'power3.out',
          overwrite: true,
        })
      }
    } else {
      gsap.to(drawerRef.current, {
        height: 0,
        duration: 0.4,
        ease: 'power3.inOut',
        overwrite: true,
        onComplete: () => {
          setDisplayMenu(null)
          setHoveredCategory(null)
          setHoveredProduct(null)
        },
      })
      if (navRowRef.current) {
        gsap.to(navRowRef.current, {
          backgroundColor: 'rgba(255,255,255,0)',
          duration: 0.4,
          ease: 'power3.inOut',
          overwrite: true,
        })
      }
    }
  }, [openMenu])

  useEffect(() => {
    const drawer = drawerRef.current
    const content = drawerContentRef.current
    if (!drawer || !content) return

    // While open, mirror the content's real-time height directly instead of
    // guessing a target ahead of time — the inner typesRef/imageBoxRef tweens
    // already provide the smoothing, so this just keeps the outer box in
    // lockstep with them on every frame instead of racing a second animation
    // against theirs.
    const ro = new ResizeObserver(() => {
      if (openMenu) {
        drawer.style.height = `${content.offsetHeight}px`
      }
    })
    ro.observe(content)
    return () => ro.disconnect()
  }, [openMenu])

  useEffect(() => {
    if (!typesRef.current) return
    gsap.to(typesRef.current, {
      height: hoveredCategory ? 'auto' : 0,
      duration: hoveredCategory ? 0.5 : 0.35,
      ease: hoveredCategory ? 'power3.out' : 'power3.inOut',
      overwrite: true,
    })
  }, [hoveredCategory])

  useEffect(() => {
    if (hoveredProduct) setDisplayProduct(hoveredProduct)
  }, [hoveredProduct])

  useEffect(() => {
    if (!imageBoxRef.current) return
    gsap.to(imageBoxRef.current, {
      height: imageVisible ? 'auto' : 0,
      duration: imageVisible ? 0.5 : 0.35,
      ease: imageVisible ? 'power3.out' : 'power3.inOut',
      overwrite: true,
      onComplete: () => {
        if (!imageVisible) setDisplayProduct(null)
      },
    })
  }, [imageVisible])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) return

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })

    let rafId: number
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        background: '#000',
      }}
    >
      {/* ── Hero ── */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
        }}
      >
      {/* Full-bleed video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      {/* Gradient overlays */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 18%), linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 22%)',
          pointerEvents: 'none',
        }}
      />

      {/* ── Nav bar ── */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: '24px',
          zIndex: 20,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <div
          style={{ display: 'flex', flexDirection: 'column', gap: NAV_V_PADDING }}
          onMouseLeave={handleMenuLeave}
        >
          <div
            ref={navRowRef}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: `${NAV_V_PADDING} 24px`,
              gap: '36px',
              background: 'rgba(255,255,255,0)',
            }}
          >
            {/* MEN */}
            <a
              href="#men"
              style={navLinkStyle(hoveredNav === 'MEN', !!openMenu)}
              onMouseEnter={() => {
                handleNavEnter('MEN')
                setHoveredNav('MEN')
              }}
              onMouseLeave={() => setHoveredNav(null)}
            >
              MEN
            </a>

            {/* WOMEN */}
            <a
              href="#women"
              style={navLinkStyle(hoveredNav === 'WOMEN', !!openMenu)}
              onMouseEnter={() => {
                handleNavEnter('WOMEN')
                setHoveredNav('WOMEN')
              }}
              onMouseLeave={() => setHoveredNav(null)}
            >
              WOMEN
            </a>

            {/* Static items */}
            {NAV_STATIC.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                style={navLinkStyle(hoveredNav === item, !!openMenu)}
                onMouseEnter={() => {
                  setOpenMenu(null)
                  setHoveredNav(item)
                }}
                onMouseLeave={() => setHoveredNav(null)}
              >
                {item}
              </a>
            ))}

            {/* CART */}
            <a
              href="#cart"
              style={navLinkStyle(hoveredNav === 'CART', !!openMenu)}
              onMouseEnter={() => {
                setOpenMenu(null)
                setHoveredNav('CART')
              }}
              onMouseLeave={() => setHoveredNav(null)}
            >
              CART(0)
            </a>
          </div>

          {/* ── Dropdown panel ── GSAP animates this box's height (0 → auto) so
              opening and closing use the same easing as the inner reveals. */}
          <div
            ref={drawerRef}
            style={{
              height: 0,
              overflow: 'hidden',
              background: '#fff',
            }}
          >
          <div ref={drawerContentRef} style={{ padding: '16px 24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
            }}
          >
            {/* Step 1 — Category */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                gap: '2px',
                flexShrink: 0,
              }}
            >
              {CATEGORIES.map((category) => (
                <a
                  key={category}
                  href={`#${category.toLowerCase()}`}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    letterSpacing: '0.08em',
                    color: hoveredCategory === category ? '#000' : 'rgba(0,0,0,0.5)',
                    textDecoration: 'none',
                    padding: '8px 0',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.2s ease',
                    display: 'block',
                  }}
                  onMouseEnter={() => handleCategoryEnter(category)}
                >
                  {category}
                </a>
              ))}
            </div>

            {/* Types + image share one hover boundary so moving the cursor
                from a product name across to the image (to click it)
                doesn't clear hoveredProduct and make the image vanish
                mid-transit — it only clears once you leave both. */}
            <div
              style={{ display: 'flex', alignItems: 'flex-start' }}
              onMouseLeave={() => setHoveredProduct(null)}
            >
              {/* Step 2 — Types, revealed below-height-wise to the right of the
                  category. Width/margin are fixed (reserved up front) so the
                  drawer never grows horizontally — only this wrapper's height
                  animates via GSAP as it's revealed/hidden. */}
              <div
                ref={typesRef}
                style={{
                  width: 'max-content',
                  marginLeft: '48px',
                  height: 0,
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  {products.map((p) => (
                    <a
                      key={p.name}
                      href={`#${p.name.toLowerCase().replace(' ', '-')}`}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '12px',
                        letterSpacing: '0.08em',
                        color:
                          hoveredProduct?.name === p.name
                            ? '#000'
                            : 'rgba(0,0,0,0.5)',
                        textDecoration: 'none',
                        padding: '8px 0',
                        whiteSpace: 'nowrap',
                        transition: 'color 0.2s ease',
                        display: 'block',
                      }}
                      onMouseEnter={() => setHoveredProduct(p)}
                    >
                      {p.name.replace(' Boot', '')}
                    </a>
                  ))}
                </div>
              </div>

              {/* Step 3 — Image preview. GSAP animates this box's height from 0 to
                  its content's natural height as the image is revealed/hidden. */}
              <div
                ref={imageBoxRef}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  marginLeft: '48px',
                  width: '175px',
                  height: 0,
                  flexShrink: 0,
                  overflow: 'hidden',
                  borderRadius: '2px',
                }}
              >
                {displayProduct && (
                  <img
                    src={displayProduct.img}
                    alt={displayProduct.name}
                    style={{
                      width: '73%',
                      height: 'auto',
                      maxHeight: '100%',
                      objectFit: 'contain',
                      display: 'block',
                      opacity: imageVisible && imgVisible ? 1 : 0,
                      transition: 'opacity 0.3s ease',
                    }}
                  />
                )}
              </div>
            </div>
          </div>
          </div>
        </div>
        </div>
      </header>

      {/* ── Logo — dead center ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      >
        <img
          src={logoSrc}
          alt="Rancho Aguirre"
          style={{
            width: 'clamp(480px, 58vw, 900px)',
            height: 'auto',
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            display: 'block',
          }}
        />
      </div>
      </section>

      {/* ── Shop by gender ── */}
      <section
        style={{
          display: 'flex',
          width: '100%',
          height: '100vh',
        }}
      >
        <ShopPanel href="#men" img={shopMenSrc} label="SHOP MEN" align="left" />
        <ShopPanel href="#women" img={shopWomenSrc} label="SHOP WOMEN" align="right" />
      </section>
    </div>
  )
}

function ShopPanel({
  href,
  img,
  label,
  align,
}: {
  href: string
  img: string
  label: string
  align: 'left' | 'right'
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <a
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        display: 'block',
        width: '50%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <img
        src={img}
        alt={label}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: align === 'left' ? 'flex-start' : 'flex-end',
          padding: '32px',
          background: hovered ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.15)',
          backdropFilter: hovered ? 'blur(6px)' : 'none',
          WebkitBackdropFilter: hovered ? 'blur(6px)' : 'none',
          transition: 'background-color 0.4s ease, backdrop-filter 0.4s ease',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '14px',
            letterSpacing: '0.2em',
            color: hovered ? '#000' : '#fff',
            textTransform: 'uppercase',
            transition: 'color 0.4s ease',
          }}
        >
          {label}
        </span>
      </div>
    </a>
  )
}

function navLinkStyle(hovered: boolean, menuOpen: boolean): React.CSSProperties {
  const color = menuOpen ? '#000' : hovered ? '#fff' : 'rgba(255,255,255,0.85)'

  return {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    letterSpacing: '0.16em',
    color,
    textDecorationLine: 'underline',
    textDecorationColor: hovered ? 'currentColor' : 'transparent',
    textUnderlineOffset: '4px',
    transition: 'color 0.2s ease, text-decoration-color 0.4s ease',
    cursor: 'pointer',
  }
}
