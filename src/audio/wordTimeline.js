// The index of the word being spoken at `time` seconds: the last word that has
// started. -1 before the first word.
export function activeWordIndex(words, time) {
  let index = -1
  for (let i = 0; i < words.length; i += 1) {
    if (words[i].start > time) break
    index = i
  }
  return index
}
