# Rewards compare a child only with themself, and are derived from attempts

The app celebrates right answers and progress with animation, sound, a mascot, stickers and a
progress path. Every reward is worked out from the child's own saved attempts, so nothing new is
stored about a child, and no reward shows one child another child's results.

## Considered options

- **A class leaderboard.** Rejected: it shows children each other's results and discourages the
  ones who most need practice.
- **Daily streaks.** Rejected: they pressure children to open the app, and school use is not daily.
- **Coins and a shop, or an avatar to dress.** Rejected for now: it needs artwork and a balanced
  economy, and it stores a balance per child.

## Consequences

- A sticker is a pure function of attempts (`src/domain/`), like progress. There is no rewards table.
- Sound is on by default with a mute button on the student pages, remembered on the device. A
  teacher can silence a whole class; students in that class get no sound and no mute button.
- Sounds are generated in the browser. No audio files, nothing from a third party.
- On iPhones the sounds play even when the phone is on silent (the page declares that it plays
  media), because children did not hear them otherwise. The class switch and the mute button are
  the ways to silence them.
