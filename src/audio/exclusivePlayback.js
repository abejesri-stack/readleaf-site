// Every audio player on the page registers here, so starting one clip pauses
// whichever one was playing.
const players = new Set()

export function registerPlayer(audio) {
  players.add(audio)
  return () => players.delete(audio)
}

export function playExclusive(audio) {
  for (const other of players) {
    if (other !== audio) other.pause()
  }
  return audio.play()
}
