---
title: "ApexNull Racing: an original anti-gravity combat racer"
date: 2026-12-14 10:20:00 -0600
tags: [ApexNull Racing, games, Godot, projects]
description: "Four generations of racing rules in one build, on a deterministic simulation core, with online races for up to eight pilots."
image: /media/apexnull/racing.webp
---
ApexNull Racing is an anti-gravity combat racer I am building in Godot 4 with a coding agent, one generation at a time. Every team, track, pilot and piece of art in it is original.

/images/projects/apexnull/racing.webp | A Gen 4 race in the browser build.

## Four generations in one build

The title screen's generation switch picks a ruleset, and every difference between generations comes from those rules files rather than from separate code:

- **Gen 1:** digital steering and walls that nearly stop you dead.
- **Gen 2:** softer walls, shield energy that eliminates you at zero, a recharge lane and time trial.
- **Gen 3:** analog input, the Zenith speed class and an elimination-scored combat mode.
- **Gen 4:** a rechargeable boost, a speed-escalation survival mode and a full post-processing stack.

## Built to be checked

The simulation is a pure core, separate from the scenes that draw it, and it is deterministic: the same inputs give the same race, bit for bit. That one decision carries the rest of the project. Golden replays and hashes catch any drift on every push, the online client predicts its own craft and reconciles against the server, and a performance change can be proved to leave the simulation untouched.

/blog/media/apexnull/architecture.svg | One deterministic core: the scenes draw it, the golden replays check it, and online play shares it.

::: gallery
/images/projects/apexnull/eliminated.webp | Shield energy at zero ends the race.
/images/projects/apexnull/results.webp | The results screen.
:::

Online play supports up to eight pilots, with AI filling any empty places at five difficulty tiers, each measured against a target pace. Circuits come from a seeded generator and an authoring tool for loops, corkscrews and a closed pipe, and a validator checks every one before it ships. A browser build runs inside Discord as an Activity.

## Status

All four generations are playable from one build, with tooling and local continuous integration. The Discord Activity build is in progress. The source is private, so the [project page](/work/projects/apexnull/) is the public record of it.
