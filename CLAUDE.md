# mariner-obsidian

An Obsidian community plugin that draws ` ```mariner ` code blocks. Design spec: `docs/superpowers/specs/2026-12-28-mariner-obsidian-design.md`.

`npm run check` runs against a stand-in for Obsidian (top of `scripts/check.mjs`), so also try a change in a real, throwaway vault: never in the user's own.

## Agent skills

### Issue tracker

GitHub Issues (`IORoot/mariner-obsidian`, via `gh`); specs in `docs/superpowers/specs/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) as GitHub labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at repo root. See `docs/agents/domain.md`.

## Changelog

A change that a user would notice adds one line to the `Unreleased` section of `CHANGELOG.md` in the same pull request, under `New features`, `Bug fixes` or `Changes`. For internal work, put `Changelog: none` on a line of its own in a commit message; otherwise CI lists the commit messages. To release, run the `Release` workflow by hand with the version and one short sentence, then publish the draft it makes.
