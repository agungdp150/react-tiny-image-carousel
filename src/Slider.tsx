import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react'

export type SliderImage = {
  src: string
  alt: string
  caption?: string
}

export type SliderProps = {
  slides: SliderImage[]
  initialIndex?: number
  loop?: boolean
  autoplay?: boolean
  interval?: number
  showArrows?: boolean
  showDots?: boolean
  className?: string
  ariaLabel?: string
  onSlideChange?: (index: number) => void
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

export function Slider({
  slides,
  initialIndex = 0,
  loop = true,
  autoplay = false,
  interval = 5000,
  showArrows = true,
  showDots = true,
  className,
  ariaLabel = 'Image slider',
  onSlideChange,
}: SliderProps) {
  const maxIndex = Math.max(slides.length - 1, 0)
  const [currentIndex, setCurrentIndex] = useState(() =>
    clamp(initialIndex, 0, maxIndex),
  )
  const [isPaused, setIsPaused] = useState(false)
  const pointerStartX = useRef<number | null>(null)

  const displayIndex = clamp(currentIndex, 0, maxIndex)
  const currentSlide = slides[displayIndex]
  const canNavigate = slides.length > 1
  const rootClassName = useMemo(
    () => ['srs-slider', className].filter(Boolean).join(' '),
    [className],
  )

  const changeSlide = useCallback(
    (nextIndex: number) => {
      const normalizedIndex = clamp(nextIndex, 0, maxIndex)

      setCurrentIndex(normalizedIndex)
      if (displayIndex !== normalizedIndex) {
        onSlideChange?.(normalizedIndex)
      }
    },
    [displayIndex, maxIndex, onSlideChange],
  )

  const goTo = useCallback(
    (nextIndex: number) => {
      changeSlide(nextIndex)
    },
    [changeSlide],
  )

  const goNext = useCallback(() => {
    if (!canNavigate) {
      return
    }

    const nextIndex =
      displayIndex === maxIndex ? (loop ? 0 : maxIndex) : displayIndex + 1

    changeSlide(nextIndex)
  }, [canNavigate, changeSlide, displayIndex, loop, maxIndex])

  const goPrevious = useCallback(() => {
    if (!canNavigate) {
      return
    }

    const nextIndex =
      displayIndex === 0 ? (loop ? maxIndex : 0) : displayIndex - 1

    changeSlide(nextIndex)
  }, [canNavigate, changeSlide, displayIndex, loop, maxIndex])

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const target = event.target as Element

      if (!canNavigate || target.closest('.srs-arrow')) {
        return
      }

      pointerStartX.current = event.clientX
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [canNavigate],
  )

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (pointerStartX.current === null) {
        return
      }

      const dragDistance = event.clientX - pointerStartX.current
      pointerStartX.current = null

      if (Math.abs(dragDistance) < 40) {
        return
      }

      if (dragDistance > 0) {
        goPrevious()
      } else {
        goNext()
      }
    },
    [goNext, goPrevious],
  )

  useEffect(() => {
    if (!autoplay || isPaused || !canNavigate) {
      return
    }

    const timer = window.setInterval(goNext, Math.max(interval, 1000))

    return () => window.clearInterval(timer)
  }, [autoplay, canNavigate, goNext, interval, isPaused])

  if (slides.length === 0) {
    return (
      <div className={rootClassName} aria-label={ariaLabel}>
        <div className="srs-empty">No slides available</div>
      </div>
    )
  }

  return (
    <section
      className={rootClassName}
      aria-label={ariaLabel}
      aria-roledescription="carousel"
      tabIndex={0}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          goPrevious()
        }

        if (event.key === 'ArrowRight') {
          event.preventDefault()
          goNext()
        }

        if (event.key === 'Home') {
          event.preventDefault()
          goTo(0)
        }

        if (event.key === 'End') {
          event.preventDefault()
          goTo(maxIndex)
        }
      }}
    >
      <div
        className="srs-viewport"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStartX.current = null
        }}
      >
        <img
          className="srs-image"
          src={currentSlide.src}
          alt={currentSlide.alt}
          draggable={false}
        />

        {currentSlide.caption ? (
          <p className="srs-caption">{currentSlide.caption}</p>
        ) : null}

        {showArrows && canNavigate ? (
          <div className="srs-arrows">
            <button
              type="button"
              className="srs-arrow srs-arrow-previous"
              aria-label="Previous slide"
              onClick={goPrevious}
              disabled={!loop && displayIndex === 0}
            />
            <button
              type="button"
              className="srs-arrow srs-arrow-next"
              aria-label="Next slide"
              onClick={goNext}
              disabled={!loop && displayIndex === maxIndex}
            />
          </div>
        ) : null}
      </div>

      {showDots && canNavigate ? (
        <div className="srs-dots" role="tablist" aria-label="Choose slide">
          {slides.map((slide, index) => (
            <button
              key={`${slide.src}-${index}`}
              type="button"
              className="srs-dot"
              role="tab"
              aria-label={`Show slide ${index + 1}`}
              aria-selected={index === displayIndex}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
