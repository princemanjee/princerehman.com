---
title: "FleetCommand: running a fleet of coding agents without losing track of them"
date: 2026-12-14 10:25:00 -0600
tags: [FleetCommand, AI agents, projects]
description: "FleetCommand gives every level of software delivery its own rank, scope and git boundary, so many coding agents can work at once and nothing reaches main unchecked."
image: /media/fleetcommand/mac-agent-map.webp
---
Running one coding agent is straightforward. Running ten at once is where the trouble starts: agents overwrite each other's work, planning and doing get mixed together, and tokens are spent on context that no single agent needed. FleetCommand is the system I built to solve that problem.

/blog/media/fleetcommand/mac-agent-map.webp | The FleetView map: each agent's status, from the Spacedock to the agents waiting on a decision.

## How it works

FleetCommand maps agile delivery onto a command hierarchy. Epics become Planets, features become Space Stations, sprints become Ships, tasks go to Commanders and atomic work items go to Fighter sub-agents. Each rank has its own scope and its own git boundary.

- **One point of contact.** You talk to a single supervisor, the First Mate. It plans the work, starts agents, answers their questions and brings finished work back to you.
- **Isolation by default.** Every agent works in its own copy of the repository, on its own branch. Nothing reaches `main` until it is checked and accepted.
- **The right model for the job.** Each rank is routed to the inference tier it actually needs, so planning and review get the strongest model and routine work does not.
- **Your machines, your folders.** It runs on macOS and Windows, with Linux smoke-tested, inside the project folders you already have, through one command-line program, `fleetctl`, and one window, FleetView.

/blog/media/fleetcommand/hierarchy.svg | Each rank holds one level of the plan, and a task reaches main only after it is checked and accepted.

/blog/media/fleetcommand/mac-dashboard.webp | The FleetView dashboard: agents working, tasks waiting on the owner, spend and token use.

## A working example

This blog is one. The task to build it was planned, dispatched to a Commander in its own berth, built, checked and committed on its own branch, and then handed back for review before anything was published.

## Try it

FleetCommand is open source. The repository has the install steps, the user manual and the full glossary of ranks.

- Repository: [github.com/princemanjee/FleetCommand](https://github.com/princemanjee/FleetCommand)
- Project page: [cv.princerehman.com/FleetCommand](https://cv.princerehman.com/FleetCommand/)

If you run more than one agent at a time and want to compare notes, [let me know](/contact/).
