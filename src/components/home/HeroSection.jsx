import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import AppStoreBadge from '../AppStoreBadge.jsx'
import PhoneFrame from '../PhoneFrame.jsx'
import { playExclusive, registerPlayer } from '../../audio/exclusivePlayback.js'
import { activeWordIndex } from '../../audio/wordTimeline.js'
import timings from '../../audio/lewis-wind-in-the-willows.json'

const { words } = timings

export default function HeroSection() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [active, setActive] = useState(-1)

  useEffect(() => registerPlayer(audioRef.current), [])

  // While playing, follow the clip frame by frame: words are ~0.2 s apart,
  // finer than the 4 Hz timeupdate event.
  useEffect(() => {
    if (!playing) return undefined
    let frame
    const tick = () => {
      setActive(activeWordIndex(words, audioRef.current.currentTime))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const toggle = () => {
    const audio = audioRef.current
    if (audio.paused) playExclusive(audio).catch(() => setPlaying(false))
    else audio.pause()
  }

  const finish = () => {
    setPlaying(false)
    setActive(-1)
    audioRef.current.currentTime = 0
  }

  return (
    <section className="home-hero">
      <div className="home-hero__copy">
        <h1>Read it.{' '}<br /><em>Or hear it.</em></h1>
        <p className="home-hero__lede">
          A calm reader built for the phone, with free classics built in and natural voices that read along with you.
        </p>
        <button type="button" className="hero-play" aria-pressed={playing} onClick={toggle}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span>Hear Lewis read</span>
          <span className="hero-play__time" aria-hidden="true">0:09</span>
        </button>
        <p className="home-hero__credit">
          Kenneth Grahame, <em>The Wind in the Willows</em> · one of 19 leaf voices
        </p>
        <AppStoreBadge />
        <audio
          ref={audioRef}
          src="/audio/lewis-wind-in-the-willows.m4a"
          preload="none"
          data-clip="hero"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={finish}
        />
      </div>
      <div className="home-hero__phone">
        <PhoneFrame dark width={290}>
          <div className="hero-page">
            <p className="hero-page__chapter">I · The River Bank</p>
            <p className="hero-page__text" data-testid="hero-passage">
              {words.map((word, index) => (
                <span key={index}>
                  <span className={index === active ? 'hero-word is-active' : 'hero-word'}>{word.word}</span>
                  {/* "nothing—absolutely": no space after a dash, as in the book */}
                  {word.word.endsWith('—') ? '' : ' '}
                </span>
              ))}
            </p>
          </div>
        </PhoneFrame>
      </div>
    </section>
  )
}
