const SOUND_KEY = 'edubloom-sound-enabled'
const SFX_VOLUME_KEY = 'edubloom-sfx-volume'
const MUSIC_ENABLED_KEY = 'edubloom-music-enabled-v3'
const MUSIC_VOLUME_KEY = 'edubloom-music-volume-v3'

export const soundFiles = {
  success:'/sfx/success.wav', tap:'/sfx/tap.wav', ai:'/sfx/ai.wav', points:'/sfx/points.wav',
  transition:'/sfx/transition.wav', error:'/sfx/error.wav', reset:'/sfx/reset.wav', celebrate:'/sfx/celebrate.wav',
}

export const loadSoundEnabled = () => localStorage.getItem(SOUND_KEY) !== 'false'
export const saveSoundEnabled = enabled => localStorage.setItem(SOUND_KEY, String(enabled))
export const loadSfxVolume = () => Number(localStorage.getItem(SFX_VOLUME_KEY) ?? 55)
export const saveSfxVolume = volume => localStorage.setItem(SFX_VOLUME_KEY, String(volume))
export const loadMusicEnabled = () => localStorage.getItem(MUSIC_ENABLED_KEY) !== 'false'
export const saveMusicEnabled = enabled => localStorage.setItem(MUSIC_ENABLED_KEY, String(enabled))
export const loadMusicVolume = () => Number(localStorage.getItem(MUSIC_VOLUME_KEY) ?? 14)
export const saveMusicVolume = volume => localStorage.setItem(MUSIC_VOLUME_KEY, String(volume))

export function playSfx(name, enabled = true, volume = .22, masterVolume = 55) {
  if (!enabled || !soundFiles[name]) return
  const audio = new Audio(soundFiles[name])
  audio.volume = Math.min(1, volume * (masterVolume / 55))
  audio.play().catch(() => {})
}
