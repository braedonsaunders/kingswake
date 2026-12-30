// Deterministic physics and scoring for Noelville Travelling Fair midway games
// and the always-wrong fortune teller. Shared identically by client animation
// and server adjudication so players can time the visual ring or power gauge.
import { hourOf } from './settle/kit.js'

const { PI, sin, cos, abs, min, max, round } = Math

// 1. RING TOSS (Cobalt & Cream Tent)
// A hemp aiming ring sweeps smoothly over the green milk-bottle necks.
// Press E as it crosses the centre bottle neck for a clean ringer!
export function ringTossWave(time) {
  const t = Number(time) || 0
  // Smooth compound sweep with ~2.6 s main cycle so players can read and time it
  const x = sin(t * 2.4) * 0.72 + sin(t * 5.1 + 0.9) * 0.24
  const d = abs(x)
  const sweet = max(0, min(1, 1 - d / 0.96))
  const tier = d <= 0.26 ? 'bullseye' : d <= 0.46 ? 'rim' : 'miss'
  return { x, d, sweet, tier }
}

export function ringTossThrow(time) {
  const w = ringTossWave(time)
  const hit = w.tier === 'bullseye' || w.tier === 'rim'
  const pts = w.tier === 'bullseye' ? 2 : w.tier === 'rim' ? 1 : 0
  return { hit, pts, tier: w.tier, x: w.x, sweet: w.sweet }
}

export function ringTossPrize(hits, beatRival = false) {
  if (hits >= 3) return { keep: 'fair-crown', name: 'a gilded paper crown' }
  if (hits >= 2 || beatRival) return { keep: 'fair-turnip', name: 'an enormous felt turnip' }
  if (hits >= 1) return { keep: 'fair-kazoo', name: 'a tin midway kazoo' }
  return null
}

// 2. HIGH-STRIKER BELL TOWER (7.8 m Timber Tower & Sawmill-Gong Crown Bell)
// A painted brass pointer sweeps up and down the oak strength gauge (~2.2 s cycle).
// Strike at the top of the swing to send the iron puck clanging into the 20 ft bell!
export function strikerWave(time) {
  const t = Number(time) || 0
  // Peaked wave so the top bell zone (~18-20 ft) takes honest timing
  const raw = 0.5 - 0.5 * cos(t * 2.85)
  const power = Math.pow(raw, 1.35)
  const feet = round((6.0 + power * 14.0) * 10) / 10
  const bell = feet >= 18.0
  const tier = bell ? 'bell' : feet >= 14.5 ? 'high' : feet >= 10.5 ? 'mid' : 'low'
  return { power, feet, bell, tier }
}

export function strikerHit(time) {
  return strikerWave(time)
}

export function strikerPrize(feet, bell, beatRival = false) {
  if (bell) return { keep: 'fair-pin', name: 'a crooked top-hat tin pin' }
  if (feet >= 14.5 || beatRival) return { keep: 'fair-rosette', name: 'a ridiculous blue rosette' }
  return { keep: 'fair-egg', name: 'a jar of pickled fairground eggs' }
}

// 3. MADAME CELESTE - THE FORTUNE TELLER WHO IS ALWAYS WRONG
// Reads the real world clock and weather and solemnly predicts the exact opposite,
// plus wildly inaccurate personal readings.
const WRONG_EXTRA = [
  '“Wait! I also see you arriving here on a camel, with seven brass trumpets and not a single boot to your name.”',
  '“And your pockets hold nothing but dry sawdust and an angry goose! Do not deny the crystal, traveller.”',
  '“Beware a tall man in a purple top-hat who will hand you forty silver dollars before supper. Avoid him at all costs.”',
  '“The cards whisper that you have never once set foot near a lake in your entire life. Pure desert blood, I can tell.”',
  '“Before Tuesday you shall be elected Mayor of Sturgeon Falls by unanimous vote of the beavers. Mark my words!”'
]

export function wrongFortune(time, weather = {}, visitCount = 1) {
  const h = hourOf(Number(time) || 0)
  const isEveningOrNight = h >= 17.5 || h < 5.5
  const wet = (weather.rain || 0) > 0.15 || (weather.storm || 0) > 0.2
  const idx = Math.abs(Math.floor(visitCount || 1) - 1) % WRONG_EXTRA.length

  let opening
  if (wet) {
    opening = 'Madame Céleste squints deep into her cloudy glass sphere while rain patters onto the velvet awning. “Bone dry! Not a drop of rain within eighty miles of Noelville, and the dust shall stay parched till Michaelmas!”'
  } else if (isEveningOrNight) {
    opening = 'Madame Céleste shields her eyes dramatically under the glowing evening lanterns. “Mercy, what blinding midday sun! High noon blazes overhead, and not a lantern shall be needed for hours!”'
  } else {
    opening = 'Madame Céleste shivers inside her sun-drenched indigo tent and pulls her shawl tight. “Ah, pitch midnight and a howling February blizzard outside! Thank heavens you found shelter from the frostbite!”'
  }
  return opening + ' ' + WRONG_EXTRA[idx]
}
