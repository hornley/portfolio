# Single screen profile design

## Intent

Replace the five scroll-driven profile messages with a concise introduction that immediately identifies Harley Buendia and his interest in creating software.
Also make the GestureDeck link point to its site root and show Near But Far as an open source project with its repository link.
Replace Sora's project description with the requested focus on self-hosted personal assistance, daily routines, automated email briefings, and tasks.

## Design

Show “Harley Buendia” as the main name, with “Love and passion for creating software” below it. Keep the existing portrait. Make the hero a single screen rather than a five-screen scroll sequence, and remove the now-unneeded scroll-driven copy behavior and scroll prompt.

## Approaches

- Keep the tall pinned hero and change only its text. This preserves the extra scroll distance without adding useful profile content.
- Use a single-screen hero with the same portrait and requested copy. **Recommended:** it removes the five-part scroll and presents the introduction at once.

## Scope and constraints

Update the existing hero markup, its layout styles, and the JavaScript that advances hero copy while scrolling. Preserve the rest of the page and existing responsive layout. Do not add dependencies or new interactions.

Update the GestureDeck project URL to `https://gesturedeck-two.vercel.app/`. Replace Near But Far's private-source label with a link to `https://github.com/hornley/near-but-far`.
Replace Sora's current technical description with: “A self-hosted personal AI assistant that improves my daily routines with automated email briefings, task management, text and voice conversations, and delegated research agents.”

## Success

The profile shows one static introduction with the name above the tagline, alongside the portrait, and scrolling proceeds directly to the next section.
GestureDeck opens at the requested site root, and Near But Far is labeled with a link to its public repository.
Sora's description presents the product in terms of the daily routines it supports.
