import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { playExclusive, registerPlayer } from '../../audio/exclusivePlayback.js'

// Clips are the app's own voice previews (leaf/Resources/VoicePreviews).
const VOICES = [
  { id: 'bm_lewis', name: 'Lewis', accent: 'British' },
  { id: 'af_heart', name: 'Heart', accent: 'American' },
  { id: 'bf_emma', name: 'Emma', accent: 'British' },
  { id: 'bm_george', name: 'George', accent: 'British' },
  { id: 'af_bella', name: 'Bella', accent: 'American' },
  { id: 'am_michael', name: 'Michael', accent: 'American' },
]

function VoiceTile({ voice }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => registerPlayer(audioRef.current), [])

  const toggle = () => {
    const audio = audioRef.current
    if (audio.paused) playExclusive(audio).catch(() => setPlaying(false))
    else audio.pause()
  }

  return (
    <div className="voice-tile">
      <button
        type="button"
        className="voice-tile__play"
        aria-label={`Play ${voice.name}`}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
      <div>
        <p className="voice-tile__name">{voice.name}</p>
        <p className="voice-tile__accent">{voice.accent}</p>
      </div>
      <audio
        ref={audioRef}
        src={`/audio/voices/${voice.id}.m4a`}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); audioRef.current.currentTime = 0 }}
      />
    </div>
  )
}

export default function VoicesSection() {
  return (
    <section className="home-section voices-band" data-testid="voices-section">
      <div className="home-section__inner">
        <p className="home-eyebrow">leaf voices</p>
        <h2>Nineteen voices, made for long listening.</h2>
        <p className="voices-band__lede">
          Natural voices that read your book aloud while the words light up on the page. Press play to hear a few.
        </p>
        <div className="voices-band__grid">
          {VOICES.map((voice) => <VoiceTile key={voice.id} voice={voice} />)}
        </div>
        <p className="voices-band__more">All 19 in the app.</p>
        <ul className="voices-band__facts">
          <li>Runs on your iPhone</li>
          <li>Works offline</li>
          <li>Your books are never uploaded</li>
        </ul>
        <p className="voices-band__tier">
          20 minutes free every day. Unlimited with leaf Pro. Apple&rsquo;s voices are always free.
        </p>
        <p className="voices-band__fine">
          leaf voices read English books on iPhones with 6 GB of memory or more. Other books use Apple&rsquo;s voices.
        </p>
      </div>
    </section>
  )
}
