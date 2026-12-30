---
gameSlug: dont-fart
canDie: true
hasScore: true
videoItems: true
badges: true
clientDir: .
buildCommand: npm run build
distDir: dist
notApplicable:
  walks: Players are seated or stand still for the whole game, so there is no walk to animate.
  gems: Nothing is ever sold for Gems or real money. Everything costs coins earned by playing.
  gameStore: Same reason as gems.
---

# Don't Fart: answers for Bloxity

- **canDie: true** - being caught (100% suspicion) is the "death": it opens the death screen, and a revive video ("Talk your way out") puts the player back in the round.
- **hasScore: true** - boards: `coins` (total earned), `stars`, `endless` (best time, weekly), `farts` (sum, weekly). Submitted by the game server only.
- **videoItems: true** and **badges: true** - the lists in `RIBBONS_AND_VIDEO_ITEMS.md` were approved by the owner on 30 December 2026.
- Gameplay banners are off (`gameplay` is declared without `show`).
