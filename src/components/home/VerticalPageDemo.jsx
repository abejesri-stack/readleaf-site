import PhoneFrame from '../PhoneFrame.jsx'

// The opening of The Wind in the Willows (public domain). The third page
// repeats the first so the loop restarts without a visible jump.
const PAGES = [
  'The Mole had been working very hard all the morning, spring-cleaning his little home. First with brooms, then with dusters; then on ladders and steps and chairs, with a brush and a pail of whitewash; till he had dust in his throat and eyes, and splashes of whitewash all over his black fur, and an aching back and weary arms.',
  'Spring was moving in the air above and in the earth below and around him, penetrating even his dark and lowly little house with its spirit of divine discontent and longing.',
]

export default function VerticalPageDemo() {
  return (
    <PhoneFrame width={270}>
      <div className="vertical-demo" role="img" aria-label="A leaf page sliding up to the next one">
        <div className="vertical-demo__track">
          {[...PAGES, PAGES[0]].map((text, index) => (
            <div className="vertical-demo__page" key={index} aria-hidden="true">
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </PhoneFrame>
  )
}
