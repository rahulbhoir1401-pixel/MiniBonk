Place these two audio files in this folder (client/public/audio/):

  dry-fart.mp3          -> Played when the player takes damage (1.25s cooldown)
  cat-laugh-meme-1.mp3  -> Played on Game Over (stops any active hurt SFX first)

If either file is missing or blocked by browser autoplay policies, the game
gracefully falls back to its built-in retro Web Audio synth sound with zero
console errors.
