# Nameless

## A Deck of Oracles

Divination for doomscrollers. Ask a question, and let something older than the feed answer it.

**[nameless.quest](https://nameless.quest)**

## Who's here

**The I Ching.** Cast a hexagram, watch its lines change, and read it in the Wilhelm translation or manpo's. Or wander all 64, hear the pinyin, and admire the symmetries.

**Tarot.** Draw one card, three, a Horseshoe or a Celtic Cross, from any of three decks:

| Deck               | Cards by                       | Words by     |
| ------------------ | ------------------------------ | ------------ |
| Tarot de Marseille | Yoav Ben-Dov's CBD restoration | Yoav Ben-Dov |
| Smith-Waite        | Pamela Colman Smith, 1909      | A. E. Waite  |
| Soimoi             | Mike Koz                       | Mark McElroy |

Readings are kept in a journal, in your browser.

There's room at the table for more. Runes, Ogham and geomancy have been seen near the door.

## Running it

It's Vue 3, Vite and PostCSS, with Pug for the templates. You'll need Node and [pnpm](https://pnpm.io).

| Command        | What it does                                     |
| -------------- | ------------------------------------------------ |
| `pnpm install` | Installs everything                              |
| `pnpm dev`     | Runs it at `localhost:2022`, reloading as you go |
| `pnpm test`    | Runs the tests                                   |
| `pnpm lint`    | Checks the code                                  |
| `pnpm tidy`    | Formats the code, then checks it                 |
| `pnpm build`   | Builds the site into `dist`                      |

Netlify publishes `trunk`.

## Finding your way

- `src/config/website.ts` has the name, tagline and description, which feed the page's head, the link previews and the app manifest.
- `src/data` has the hexagrams, the decks and their words.
- `src/composables/spreads.ts` has the tarot spreads.
- `docs/tarot` has the thinking behind the tarot: how it's built, how to add a deck or a spread, and where the spreads come from.

## Whose work this is

The code is MIT. The words and pictures belong to their makers, on their own terms, and some can't be used commercially. Each deck has its licence beside it, in `public/cards` and `src/data/tarot`. The rest are thanked on the [Gratitude page](https://nameless.quest/gratitude).

This Nameless project is managed loosely in Kerry's Commonplace: <https://kerrbear.wtf/intend/nameless>
