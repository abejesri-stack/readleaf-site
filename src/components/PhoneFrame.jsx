// An iPhone outline around a screen. `dark` paints the screen in leaf's Dark
// theme paper; otherwise it is Light theme paper.
export default function PhoneFrame({ width = 280, dark = false, children }) {
  return (
    <div className={dark ? 'phone-frame phone-frame--dark' : 'phone-frame'} style={{ maxWidth: `${width}px` }}>
      <div className="phone-frame__screen">
        <div className="phone-frame__island" aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}
