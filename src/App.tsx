import { useState } from 'react'
import demoSlideOne from './assets/demo-slides/demo-1.jpg'
import demoSlideTwo from './assets/demo-slides/demo-2.jpg'
import demoSlideThree from './assets/demo-slides/demo-3.jpg'
import { Slider, type SliderImage, type SliderProps } from './index'
import './App.css'

const slides: SliderImage[] = [
  {
    src: demoSlideOne,
    alt: 'Misty mountain valley with a river at sunrise',
    caption: 'Full-width responsive image slider with autoplay and captions.',
  },
  {
    src: demoSlideTwo,
    alt: 'Wildflower meadow below a dramatic cloudy sky',
    caption: 'The same slide data can be reused across multiple slider modes.',
  },
  {
    src: demoSlideThree,
    alt: 'Golden light over green mountain ridges and a small lake',
    caption: 'Use your own images from src/assets or public folders.',
  },
]

const standaloneSlides: SliderImage[] = slides.map(({ src, alt }) => ({
  src,
  alt,
}))

type ModeExample = {
  title: string
  description: string
  code: string
  slides?: SliderImage[]
  props: Omit<Partial<SliderProps>, 'slides' | 'className' | 'ariaLabel'>
}

const modeExamples: ModeExample[] = [
  {
    title: 'Autoplay',
    description: 'Slides advance automatically and pause on hover or focus.',
    code: '<Slider slides={slides} autoplay interval={3000} />',
    props: {
      autoplay: true,
      interval: 3000,
    },
  },
  {
    title: 'Manual',
    description: 'No autoplay. Users control movement with arrows, dots, keyboard, or swipe.',
    code: '<Slider slides={slides} />',
    props: {},
  },
  {
    title: 'No loop',
    description: 'Stops at the first and last slide instead of wrapping around.',
    code: '<Slider slides={slides} loop={false} />',
    props: {
      loop: false,
    },
  },
  {
    title: 'Minimal',
    description: 'Only the image area. Useful when you want swipe and keyboard controls only.',
    code: '<Slider slides={slides} showArrows={false} showDots={false} />',
    props: {
      showArrows: false,
      showDots: false,
    },
  },
  {
    title: 'Standalone',
    description: 'Only the slider UI with no slide captions or extra description content.',
    code: '<Slider slides={slidesWithoutCaptions} />',
    slides: standaloneSlides,
    props: {},
  },
]

function App() {
  const [activeSlide, setActiveSlide] = useState(0)

  return (
    <main className="demo-shell">
      <section className="demo-copy" aria-labelledby="demo-title">
        <img
          className="demo-logo"
          src="/logo-light.svg"
          width="720"
          height="180"
          alt="React Tiny Image Carousel"
        />
        <h1 id="demo-title">Tiny React image carousel</h1>
        <p>
          A compact slider component with typed props, autoplay pause on
          interaction, keyboard navigation, and plain CSS styling.
        </p>
      </section>

      <section className="demo-stage" aria-label="Slider demo">
        <Slider
          className="demo-featured-slider"
          slides={slides}
          autoplay
          interval={3500}
          onSlideChange={setActiveSlide}
        />
        <div className="demo-meta" aria-live="polite">
          Slide {activeSlide + 1} of {slides.length}
        </div>
      </section>

      <section className="demo-modes" aria-labelledby="modes-title">
        <div className="demo-section-heading">
          <h2 id="modes-title">Modes</h2>
          <p>
            Each example uses the same slide data with different props. On
            touch devices, swipe handles slide movement without arrow buttons.
          </p>
        </div>

        <div className="demo-mode-grid">
          {modeExamples.map((example) => (
            <article className="demo-mode" key={example.title}>
              <div className="demo-mode-copy">
                <h3>{example.title}</h3>
                <p>{example.description}</p>
              </div>
              <Slider
                slides={example.slides ?? slides}
                ariaLabel={`${example.title} slider example`}
                {...example.props}
              />
              <pre>
                <code>{example.code}</code>
              </pre>
            </article>
          ))}
        </div>
      </section>

      <section className="demo-usage" aria-labelledby="usage-title">
        <h2 id="usage-title">Usage</h2>
        <pre>
          <code>{`import { Slider } from 'react-tiny-image-carousel'
import 'react-tiny-image-carousel/style.css'

<Slider
  className="featured-slider"
  slides={slides}
  autoplay
  interval={3500}
/>`}</code>
        </pre>
      </section>
    </main>
  )
}

export default App
