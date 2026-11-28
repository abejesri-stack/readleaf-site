// Playwright's Chromium can't decode AAC, so the homepage tests swap media
// playback for a fake: play() and pause() flip `paused` and fire the usual
// events, and tests set currentTime to move through a clip.
// Passed to page.addInitScript, so it must not use anything outside itself.
export function fakeAudio() {
  const proto = HTMLMediaElement.prototype
  Object.defineProperty(proto, 'paused', {
    configurable: true,
    get() { return this.fakePaused ?? true },
  })
  Object.defineProperty(proto, 'currentTime', {
    configurable: true,
    get() { return this.fakeTime ?? 0 },
    set(value) { this.fakeTime = value },
  })
  proto.play = function play() {
    this.fakePaused = false
    this.dispatchEvent(new Event('play'))
    return Promise.resolve()
  }
  proto.pause = function pause() {
    if (this.fakePaused === false) {
      this.fakePaused = true
      this.dispatchEvent(new Event('pause'))
    }
  }
  proto.load = function load() {}
}
