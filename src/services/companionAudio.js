const volume = 0.8

export function createCompanionAudio() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContext) return null

  try {
    const context = new AudioContext()
    const output = context.createGain()
    output.gain.value = volume
    output.connect(context.destination)
    return { context, output, clips: new Map(), playing: null, playRequest: 0 }
  } catch {
    return null
  }
}

export function setCompanionVolume(audio, enabled) {
  const now = audio.context.currentTime
  audio.output.gain.cancelScheduledValues(now)
  audio.output.gain.setTargetAtTime(enabled ? volume : 0, now, 0.012)

  if (!enabled) {
    audio.playRequest += 1
    audio.playing?.stop()
    audio.playing = null
  }
}

function loadCompanionClip(audio, championId, ability) {
  const clipId = `${championId}-${ability}`
  if (!audio.clips.has(clipId)) {
    const clip = fetch(`/companions/${clipId}.mp3`)
      .then((response) => {
        if (!response.ok) throw new Error(`Companion audio could not load for ${clipId}.`)
        return response.arrayBuffer()
      })
      .then((bytes) => audio.context.decodeAudioData(bytes))
      .catch((error) => {
        audio.clips.delete(clipId)
        throw error
      })

    audio.clips.set(clipId, clip)
  }

  return audio.clips.get(clipId)
}

export async function playCompanionSound(audio, championId, ability) {
  const request = ++audio.playRequest
  const { context, output } = audio

  try {
    const ready = context.state === 'running' ? undefined : context.resume()
    const [, buffer] = await Promise.all([ready, loadCompanionClip(audio, championId, ability)])
    if (context.state !== 'running' || request !== audio.playRequest) return

    audio.playing?.stop()
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(output)
    source.onended = () => {
      source.disconnect()
      if (audio.playing === source) audio.playing = null
    }
    source.start()
    audio.playing = source
  } catch (error) {
    if (context.state !== 'closed') console.warn('Companion audio could not play.', error)
  }
}
