import { useEffect, useMemo, useRef } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import {
  Activity01Icon,
  Clock01Icon,
  Globe02Icon,
  Layers01Icon,
  PieChartIcon,
  Shield01Icon,
} from '@hugeicons/core-free-icons'
import './MagicBento.css'

export interface MagicBentoCardItem {
  id: string
  label: string
  value: string
  description: string
  icon?: IconSvgElement
  colSpan?: number
  onClick?: () => void
}

export interface MagicBentoProps {
  cards?: MagicBentoCardItem[]
  columns?: number
  rowHeight?: number
  gap?: number
  radius?: number
  enableBorderGlow?: boolean
  enableSpotlight?: boolean
  spotlightRadius?: number
  clickEffect?: boolean
  enableStars?: boolean
  particleCount?: number
  enableTilt?: boolean
  enableMagnetism?: boolean
  textAutoHide?: boolean
  intro?: boolean
}

const DEFAULT_CARDS: MagicBentoCardItem[] = [
  {
    id: 'active-time',
    label: 'Total Time Opened Today',
    value: '0s',
    description: 'Wall-clock time tracked across active sessions',
    icon: Clock01Icon,
    colSpan: 2,
  },
  {
    id: 'active-apps',
    label: 'Active Applications',
    value: '0',
    description: 'Applications running right now',
    icon: Activity01Icon,
  },
  {
    id: 'tracked-procs',
    label: 'Tracked Processes',
    value: '0',
    description: 'OS processes grouped under active apps',
    icon: Layers01Icon,
  },
  {
    id: 'chrome-tabs',
    label: 'Chrome Tabs',
    value: '0',
    description: 'Active tab per open Chrome window',
    icon: Globe02Icon,
  },
  {
    id: 'usage-pie',
    label: 'Usage Breakdown',
    value: '—',
    description: 'Top application share today',
    icon: PieChartIcon,
    colSpan: 2,
  },
  {
    id: 'ignored',
    label: 'Ignored Processes',
    value: '0',
    description: 'Background processes excluded from tracking',
    icon: Shield01Icon,
  },
]

export default function MagicBento({
  cards = DEFAULT_CARDS,
  columns = 4,
  rowHeight = 200,
  gap = 12,
  radius = 20,
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  clickEffect = true,
  enableStars = false,
  particleCount = 24,
  enableTilt = false,
  enableMagnetism = false,
  textAutoHide = true,
  intro = true,
}: MagicBentoProps) {
  const gridRef = useRef<HTMLDivElement | null>(null)
  const spotlightRef = useRef<HTMLDivElement | null>(null)

  const stars = useMemo(() => {
    if (!enableStars || particleCount <= 0) return []
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      left: `${(i * 37) % 100}%`,
      top: `${(i * 53) % 100}%`,
    }))
  }, [enableStars, particleCount])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const handleMouseMove = (e: MouseEvent) => {
      if (enableSpotlight && spotlightRef.current) {
        spotlightRef.current.style.left = `${e.clientX}px`
        spotlightRef.current.style.top = `${e.clientY}px`
        spotlightRef.current.style.opacity = '1'
      }

      if (!enableBorderGlow && !enableTilt && !enableMagnetism) return
      const cardEls = grid.querySelectorAll<HTMLElement>('.magic-bento-card')
      cardEls.forEach((card) => {
        const rect = card.getBoundingClientRect()
        const relX = e.clientX - rect.left
        const relY = e.clientY - rect.top
        const dist = Math.hypot(
          Math.max(rect.left - e.clientX, 0, e.clientX - rect.right),
          Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom),
        )

        if (enableBorderGlow) {
          const intensity = Math.max(0, 1 - dist / spotlightRadius)
          card.style.setProperty('--glow-x', `${relX}px`)
          card.style.setProperty('--glow-y', `${relY}px`)
          card.style.setProperty('--glow-intensity', intensity.toFixed(3))
        }

        if (dist === 0 && (enableTilt || enableMagnetism)) {
          const normX = (relX / rect.width - 0.5) * 2
          const normY = (relY / rect.height - 0.5) * 2
          const tiltPart = enableTilt
            ? `perspective(800px) rotateX(${(-normY * 4).toFixed(2)}deg) rotateY(${(normX * 4).toFixed(2)}deg)`
            : ''
          const magPart = enableMagnetism
            ? `translate(${(normX * 4).toFixed(2)}px, ${(normY * 4).toFixed(2)}px)`
            : ''
          card.style.transform = `${tiltPart} ${magPart}`.trim()
        } else if (enableTilt || enableMagnetism) {
          card.style.transform = ''
        }
      })
    }

    const handleMouseLeave = () => {
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = '0'
      }
      const cardEls = grid.querySelectorAll<HTMLElement>('.magic-bento-card')
      cardEls.forEach((card) => {
        card.style.setProperty('--glow-intensity', '0')
        if (enableTilt || enableMagnetism) {
          card.style.transform = ''
        }
      })
    }

    grid.addEventListener('mousemove', handleMouseMove)
    grid.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      grid.removeEventListener('mousemove', handleMouseMove)
      grid.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [
    enableBorderGlow,
    enableMagnetism,
    enableSpotlight,
    enableTilt,
    spotlightRadius,
  ])

  const handleCardClick = (
    e: React.MouseEvent<HTMLDivElement>,
    onClick?: () => void,
  ) => {
    if (clickEffect) {
      const card = e.currentTarget
      const rect = card.getBoundingClientRect()
      const ripple = document.createElement('span')
      const size = Math.max(rect.width, rect.height)
      ripple.className = 'magic-bento-ripple'
      ripple.style.width = `${size}px`
      ripple.style.height = `${size}px`
      ripple.style.left = `${e.clientX - rect.left}px`
      ripple.style.top = `${e.clientY - rect.top}px`
      card.appendChild(ripple)
      setTimeout(() => ripple.remove(), 550)
    }
    onClick?.()
  }

  return (
    <>
      {enableSpotlight && (
        <div
          ref={spotlightRef}
          className="magic-bento-spotlight"
          style={{
            width: `${spotlightRadius * 2}px`,
            height: `${spotlightRadius * 2}px`,
          }}
        />
      )}
      <div
        ref={gridRef}
        className="magic-bento-grid"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridAutoRows: `${rowHeight}px`,
          gap: `${gap}px`,
        }}
      >
        {cards.map((item, idx) => (
          <div
            key={item.id}
            onClick={(e) => handleCardClick(e, item.onClick)}
            className={[
              'magic-bento-card',
              enableBorderGlow ? 'magic-bento-card--glow' : '',
              intro ? 'magic-bento-card--intro' : '',
              item.onClick ? 'clickable' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={
              {
                borderRadius: `${radius}px`,
                gridColumn:
                  item.colSpan && item.colSpan > 1
                    ? `span ${Math.min(item.colSpan, columns)}`
                    : undefined,
                animationDelay: intro ? `${idx * 45}ms` : undefined,
                '--spotlight-radius': `${spotlightRadius}px`,
              } as React.CSSProperties
            }
          >
            {stars.map((s) => (
              <span
                key={s.id}
                className="magic-bento-star"
                style={{ left: s.left, top: s.top }}
              />
            ))}
            <div className="magic-bento-header">
              <span className="magic-bento-label">{item.label}</span>
              {item.icon && (
                <span className="magic-bento-icon">
                  <HugeiconsIcon icon={item.icon} size={18} />
                </span>
              )}
            </div>
            <div className="magic-bento-body">
              <div className="magic-bento-value">{item.value}</div>
              <div
                className={[
                  'magic-bento-desc',
                  textAutoHide ? 'magic-bento-desc--autohide' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                title={item.description}
              >
                {item.description}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
