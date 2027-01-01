# Neon Dash

Original rhythm-platformer prototype maintained in Floot.

## Current snapshot
This repository contains the current application page, Liquid Glass styling, shared theme tokens, and the Button component copied from the Floot project.

## Runtime
This is a source snapshot from a Floot-managed project, not yet a standalone package. Floot supplies the application shell, routing, global CSS setup, and preinstalled dependencies. A conventional app scaffold and matching dependency/configuration files are still needed to run it independently.

## Prototype scope
- Fixed-step 120 Hz cube simulation
- Three test levels
- Keyboard and pointer/tap input
- Progress, attempts, restart, and level selection
- Practice-mode toggle is UI-only; checkpoints are not implemented
- Other movement modes are selectors only; their physics are not implemented
- Spacing check is heuristic, not a full reachability validator

The prototype has not yet been fully validated for level completion or collision edge cases.