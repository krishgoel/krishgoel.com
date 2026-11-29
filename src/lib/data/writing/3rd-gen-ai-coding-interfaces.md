---
title: Notes on the 3rd Generation of AI Coding Interfaces
date: 11.29.2026
time: November 2026
description: We're barely reading code anymore, and the interfaces haven't caught up. Notes on my Orchestrator workflow, the gaps in Gen-2 tools, and a hypothetical Gen-3 interface called Caravan.
tags: [{"text": "Artificial Intelligence", "styling": "tag-blue"}, {"text": "Developer Tools", "styling": "tag-green"}, {"text": "Future?", "styling": "tag-indigo"}]
cover: /images/writing/gen3-ai-interfaces.jpg
externalUrl: https://x.com/krshgl/status/2126879552840638684
displayOnIndex: true
---

I realise we're barely reading code anymore, and most of prod is still stable.

This shift feels a lot closer to what I felt when Opus 4.5 implemented a PR for me e2e last year. It gave me the confidence to scale horizontally - so I started running multiple agents in parallel (tmux, Cursor instances on "hand-created" worktrees).

This was fun for about 2 weeks, and then I was toast. My attention and ability to review code became the bottleneck. I shipped a bunch of slop I wasn't proud of and scaled back down to 3-4 worktrees max. That'd been my workflow until Opus 5.5.

Enter Opus 5.5 (and Astra 6 tbh) - this generation of models requires minimal supervision and has enough taste around code quality. I believe the interfaces are yet to catch up.

## My "Orchestrator" Workflow

My workflow right now is that I create an extra isolated session to frontload all my thinking, make decisions, and create a concrete plan using a heavy thinking model.

This agent then spawns N worktrees and runs smaller, faster models in each as an "implementor" (speed over cognition at this level). These agents write the code, run the tests, and hand the work back to the extra checkout - which reviews what they built, verifies end-to-end checks, and only pings me when a neat stack of PRs is ready with tests and demos (videos, screenshots, stats) attached. I skim the stack and ship to prod. This extra checkout is effectively the "Orchestrator".

Once you work like this for a week, going back to raw worktrees feels broken. That's my bet - the next generation of coding interfaces will make "intent" the unit of work and the Orchestrator a first-class primitive.

## The 3 Generations of Agentic Coding Interfaces

Each generation moves programmers a level of abstraction above the last. Copilot (gen 1) was a pair programmer that completed functions, Cursor (Claude Code, Codex - gen 2) could finish entire tickets and made them into reviewable PRs, and the 3rd generation will move us from reading code to verifying "intent".

Here's what I feel are the gaps in the Gen-2 interfaces:

- **Verification stops at CI:** unit tests prove the code runs; they don't prove the agent built what you actually meant. So you still end up reading the diff.
- **Memory stops at manually maintained CLAUDE.md and AGENTS.md files:** Nothing remembers your engineering taste, how you structure work, or the decisions you make across projects. The models only now have become good enough to maintain these files themselves, but we can go further.
- **Initiative is still zero.** Every session dies the moment its PR merges, and nothing happens until you type another prompt. We need more proactivity - the "aftercare": checking if it's working in prod as expected, can we reduce latency, can we spot errors without human intervention.

Harnesses are already minimal, commoditized and getting better every month, so Gen 3 isn't a better pi-mono or Codex. Gen 3 is the layer above the harnesses that closes these three gaps.

## Walking through a Gen-3 Interface

Instead of describing this in the abstract, let me walk you through a hypothetical 3rd Gen interface called "Caravan" (named after my favourite piece of music, the one from Whiplash).

The goal with Caravan is simple: help you "ship intent to prod" and safely merge 100x more PRs.

### 0. Day zero: point it at a repo

Every codebase varies on the spectrum of "agent-friendliness" from "uninitialised" to "the Anthropic repo requiring Scion". Each stage in this spectrum needs a different kind of support - say Caravan is pointed at a repo that's:

- **Uninitialised:** it sets up the repo, protects branches, sets up deployments, initialises self improving skills, foundational DevOps
- **Initialised:** refactors, cleaner docs, better skills, faster CI, learns and improves the state of things
- **Already agent friendly:** it just helps you ship more, monitors, and self heals

This takes care of the Cold Start Problem - you can import your old sessions so it already knows how you work, and it scans your repos for setup and deployment problems and suggests how to make them more agent friendly (ps: the last mile agentic support for setting up a Git repo is still abysmal and has to be done by hand).

The goal at this stage is to become an "agent-native" repo asap.

### 1. Separate thinking from typing

Orchestration and implementation are two completely different jobs.

When you ask a single coding session to both figure out the architecture and write the code, you burn slow thinking tokens on mundane boilerplate tasks, or fast tokens that yield bad decisions. In Caravan, you do all your upfront thinking with the Orchestrator on a heavy model (say Fable, Astra, Opus). Once the plan is locked, it opens isolated worktrees and hands tight briefs to fast implementation models (Sonnet, Grok). Everything is already decided, so the coding sessions just rip.

Inside each worktree, it cuts the multi-agent circus. Spawning 10 tiny sub-agents for every small task shreds the context. Instead, each worktree has one Lead agent that writes the code and runs the tests itself, and it only spins up a separate read-only session when a fresh pair of eyes actually matters - like an independent code review.

### 2. Verify intent, not diffs

"Nobody reads code anymore" is a great tweet, but in practice you still need to know the thing works and matches what you asked for.

In Caravan, the loop is split in two:

- **Implementation agents close the code quality and unit test loop:** Tests still have to pass, CI still has to be green, and a fresh-eyes review session checks the code before the worktree is even allowed to report back.
- **The Orchestrator closes the intent loop:** The Orchestrator contrasts the final output - the working demo, recorded videos, screenshots, test artifacts, and any places where the agent had to deviate from the plan - directly against what you originally asked for.

You look at the proof, make calls only when something forced a detour from the plan, and ship. Generating that proof (videos, screenshots, screen recordings) should work out of the box, so you're not wiring it up yourself.

### 3. Never die (Upkeep and Proactivity)

"Software Factory" is the overloaded term right now but with current interfaces, the factory shuts down the second a PR is merged (end of the session). If main goes red twenty minutes later, or Sentry starts throwing a new error in prod, or a stacked PR needs a rebase, or infra and dependencies need upkeep, all of that maintenance falls back onto a human.

In Gen 3, the project's Orchestrator never dies, and it's wired up to Watchers - standing observers on CI, Sentry, Axiom logs, Slack channels, Linear etc., each built for its own signal.

Watchers never ping you directly; if they did, they'd just be another noisy pager. A Watcher wakes the Orchestrator. And because the Orchestrator holds the full context of everything currently in flight, it can keep the software healthy on its own:

- **Obvious calls happen silently (logged, never a ping):** main goes red after a merge? Fixed, tested, and merged. Your open stack drifts behind main? Rebased and re-run. Sentry throws a timeout that PR #42 in your stack already fixes? It holds instead of spinning up duplicate work.
- **You only get tapped for real tradeoffs:** Traffic 4x's and hits 429s - it ships temporary backoff to stop the bleeding, then asks: "Capped at Tier 2 RPM - bump the Anthropic limit by $500/mo, or queue background jobs?" Or a slow-endpoint fix drops a field two active clients still read - it holds the merge and asks: "Ship /v2 alongside it, or break legacy_id and notify?"

[@tushartrip](https://x.com/tushartrip) framed this kind of proactivity best - handle all the drudgery like Donna (from Suits) and then for things that really do need your call, prep you like a surgeon.

### 4. Get better every run

The friction with CLAUDE.md (or AGENTS.md, or any documentation in general) is they require maintenance by hand, and become limiters with every new generation of models.

The real engineering taste comes out in the decisions you make all day: how you split stuff across a PR stack, how you like your PR descriptions written, what kind of tests you reject, what you said in Slack, how you nudge agents in chat, things you say in PR reviews et al. Caravan learns from how you work at three levels:

- **Session level (maintains CLAUDE.md + docs):** When an agent trips over a repo quirk or a mechanical rule, it updates your rule files and code comments so the next session doesn't hit the same trap - and as new modules land, it keeps the repo index and docs in sync automatically.
- **Orchestrator level (builds Skills):** How you run an end-to-end browser check, how you write a PR description, how you verify a migration - get distilled into repeatable workflows that work across any harness.
- **Project and user level (builds a Preference Model):** Over time, it learns your defaults and architectural taste - stack choices (Python backends, Next + Electron, Bun over npm), how you split a PR stack (like keeping 3rd-party enrichment in its own PR), your bar for proof, and when you trust it to merge on green.

### 5. Disconnect from the attention economy

The biggest problem with today's multi-agent interfaces is that they are way too cluttered. If you ask Claude to design an agent orchestrator UI today, it will build you Millennium Falcon's cockpit - twelve panes, scrolling terminal logs, token counters, and blinking indicators all fighting for your eyeballs.

It shouldn't feel like a spaceship cockpit. It should feel like a garden.

Caravan disconnects you from the attention economy. Instead of demanding more of your attention, it commands less of it. When your agents are building and everything is on track, the screen is calm and quiet so you can relax or think.

And when you do want to inspect the machinery, you can zoom in and zoom out effortlessly - from the high-level conversation with your Orchestrator, down into a PR stack or worktree, down into an individual session's trace, all the way to the exact output of a single command, and right back out again.

Since it's one calm place where the work, the agents and the decisions live, it becomes the natural interface for multiplayer too.

## Why this matters

Technology takes time to diffuse. Coding is the most powerful and lucrative use case for LLMs, yes, but are even 5% of the world's programmers on it?

They're all in FOMO or disbelief (thanks [@poteto](https://x.com/poteto)), so was I until I merged 76 PRs in a day and now there's no going back.

We're at a time where we can reserve humans only for intent and taste, and have agents handle everything else. The next gen of interfaces should remember how you work, verify the output against intent, and stay awake keeping the software healthy - so you can get out of the diff-reading business and go back to building.

Bonus content: [UX mockups made with @LittlebirdAI](https://app.littlebird.ai/artifact/e4531e72-81d5-4838-80c1-0b775b872cb0).
