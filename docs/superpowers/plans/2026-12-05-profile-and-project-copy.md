# Profile and Project Copy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Simplify the profile hero and update the three project cards to the approved copy and links.

**Architecture:** Keep the existing single-page HTML, CSS, and JavaScript structure. Adjust the hero markup and responsive styles, remove scroll-stage copy behavior, and update the project card text and anchors in place.

**Tech Stack:** HTML, CSS, vanilla JavaScript.

**Spec:** [2026-12-05-single-screen-profile-design.md](../specs/2026-12-05-single-screen-profile-design.md)

## Global Constraints

- Keep the existing portrait and the rest of the page intact.
- Add no dependencies or new interactions.
- Use the approved copy and exact URLs from the spec.

## Review Focus

- Desktop and narrow viewport hero layout: tagline and name remain readable beside/above the portrait.
- Hero scrolling: no five-screen pinning or stale scroll-driven copy behavior remains.
- Project links and source status: GestureDeck uses the site root and Near But Far links to its public repository.
- Sora summary: the card includes email briefings, task management, text and voice conversations, and delegated research agents.

---

### Task 1: Update profile hero and project cards

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `script.js`

- [ ] Replace the hero's five changing lines with the name “Harley Buendia” above the tagline “Love and passion for creating software.” Keep the portrait and existing responsive composition.
- [ ] Change the hero to one viewport and remove obsolete scroll indicators and scroll-driven hero copy code, including unused helpers/listeners that serve only that behavior.
- [ ] Set GestureDeck's project URL to `https://gesturedeck-two.vercel.app/`.
- [ ] Replace Near But Far's private-source label with a link to `https://github.com/hornley/near-but-far`.
- [ ] Replace Sora's description with “A self-hosted personal AI assistant that improves my daily routines with automated email briefings, task management, text and voice conversations, and delegated research agents.”
- [ ] Review the resulting diff and search for stale hero stage behavior, old project URL, private Near But Far label, and old Sora description. Confirm none remain in the affected content.
