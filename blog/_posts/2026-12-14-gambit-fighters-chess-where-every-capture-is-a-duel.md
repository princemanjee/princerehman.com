---
title: "Gambit Fighters: chess where every capture is a duel"
date: 2026-12-14 10:15:00 -0600
tags: [Gambit Fighters, games, Godot, projects]
description: "The pieces move under FIDE chess rules, and every capture attempt cuts to a one-on-one fighting duel. The winner holds the square."
image: /media/gambit-fighters/3_fight.webp
---
In chess, a capture is certain: the attacking piece takes the square. Gambit Fighters asks what happens if it is not. The pieces move under FIDE chess rules, but every capture attempt cuts to a one-on-one, cel-shaded fighting duel, and the winner holds the square.

::: gallery
/blog/media/gambit-fighters/1_board.webp | The board, played under standard chess rules.
/blog/media/gambit-fighters/2_transition.webp | A capture attempt cuts to the arena.
/blog/media/gambit-fighters/3_fight.webp | Pawn against Rook: the Rook fights as its rock monster.
/blog/media/gambit-fighters/4_return.webp | The winner returns to hold the square.
:::

## Every piece fights its own way

All six pieces fight with their own data. Quick pieces (Pawn, Bishop, Queen) move fast and hit light; heavy pieces (Knight, Rook, King) move slower and hit hard. Each has its own Magic: the Pawn fires an energy blast from its spear, the Queen a beam from her tiara, the Bishop calls down lightning a moment after marking the spot, and the King sends a shockwave along the ground that you have to jump. The Knight has no Magic and takes less damage instead, and the Rook turns into a boulder-throwing rock monster for the length of the duel.

## Chess endings, rethought

/blog/media/gambit-fighters/capture-flow.svg | Every capture attempt is settled by a Duel.

A capture can fail. When the Defender wins, the Attacker is Repelled: it is removed and the Defender keeps its square. If removing it leaves its own king in check, that king is exposed, and the other side may make a capture attempt on it. Checkmate becomes a Last Stand, where the mated king fights the checking piece for its life. Stalemate and the other draws become a King's Duel between the two kings. With duels switched off, it plays as ordinary chess.

/blog/media/gambit-fighters/win-vortex.mp4 | A duel win.

## Under the hood

The duel simulation is deterministic, with integer maths at a fixed 60 Hz and no randomness, so every duel can be replayed from its recorded inputs. The computer opponent pairs Stockfish's candidate moves with the odds of winning each resulting duel, and its fighter reads the same snapshot a test does. Games autosave after every move and export to PGN, with each duel's result kept as a comment.

Gambit Fighters runs on Windows and macOS, built in Godot 4. The source is private. If you would like to play a build, [get in touch](/contact/).
