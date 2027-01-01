# Tarot in Nameless

Status: draft for discussion. Nothing here is built yet.

Nameless becomes a house with two oracles. Both answer the same question, in the same place, and write to the same journal. Yì stays as it is.

## What a guest does

1. **Asks.** The Oracle page keeps its one question, "What do you wonder?", and its second button becomes a choice: _Ask Yì_ or _Draw cards_.
2. **Chooses a spread.** One card, or three.
3. **Shuffles and draws.** The deck shuffles until the guest stops it, then they tap to turn each card over.
4. **Looks, then reads.** A turned card shows only its picture, name and place in the spread. A tap brings the words: keywords, then light and shadow, with shadow first when the card is reversed. Both are always there to read. One more tap opens _Fortune says…_, for whoever wants the carnival tent. A link leads to the card's own page.
5. **Moves on.** The reading is saved as the last card turns. _New Draw_ starts again without asking. The journal offers Undo on delete, as it does now.

Coming back to the Oracle mid-draw resumes it, as it does mid-cast.

## First version

| In                                                    | Later                                             |
| ----------------------------------------------------- | ------------------------------------------------- |
| One deck, all 78 cards                                | More decks, chosen in Config                      |
| One-card and three-card spreads                       | Celtic Cross and others                           |
| Drawing on screen                                     | Entering a draw from a deck in the hand           |
| Reversed cards, with a Config switch to turn them off | A choice of translator or author for the meanings |
| A page for each card, and a grid of them all          | Links between cards and hexagrams                 |

Three cards read as _Past, Present, Future_ by default.

## The cards

- Ids come from names, never numbers: `strength`, `justice`, `ace-of-cups`. Decks disagree about numbers. Rider-Waite-Smith has Strength at 8 and Justice at 11, and Marseille swaps them.
- So each card keeps its identity and meaning in one place, and each deck supplies its own numbers, titles and pictures.

```ts
interface Card {
	id: string; // 'strength', 'ace-of-cups'
	arcana: 'major' | 'minor';
	suit?: 'wands' | 'cups' | 'swords' | 'coins';
	keywords: string[];
	light: string[];
	shadow: string[];
	fortune: string[];
}

interface Deck {
	id: string;
	name: string;
	credit: string; // who made it, where the scans came from, and its licence
	cards: { [cardId: string]: { number: string; title: string; image: string } };
}

interface Spread {
	id: string;
	name: string;
	positions: string[]; // ['Past', 'Present', 'Future']
}
```

## The draw

- Shuffle all 78 with Fisher-Yates, using `crypto.getRandomValues`, and deal from the top. No card can appear twice in a reading.
- When reversals are on, each card has an even chance of landing upside down.

## The journal

`Roll` is built around a six-digit toss. It gains three optional fields, so old entries stay valid untouched:

```ts
oracle?: 'yi' | 'tarot'; // missing means 'yi'
spread?: string;
draw?: { card: string; reversed: boolean }[];
```

Places in today's code that assume a toss and have to change:

- `addRoll` in `src/store/rolls.ts` treats the same question and toss as a duplicate. Tarot readings have no toss, so a question asked twice would lose its second reading. It must compare the draw too.
- `Journal.vue` draws six lines and links to hexagrams for every entry. Tarot entries need their own layout.
- `removeRoll` in `Journal.vue` decides whether the deleted reading is still open on the Oracle by comparing question and toss. Same fix.
- `cached` in `src/store/cache.ts` holds the reading in progress, and needs `oracle`, `spread` and `draw`.

## Getting around

- New pages: `/cards` for the grid and `/cards/:id` for one card, mirroring `/changes`.
- The menu holds eight rows, sized to fit a 320×568 phone without scrolling. A ninth would overflow it. Instead, _Changes_ and _Cards_ share a switch at the top of the grid.

## Pictures

- Two WebP sizes per card, roughly 300px and 800px wide. Target: under 8 MB for the whole deck.
- Load only the cards on screen. Keep them out of the app's initial offline download, and cache each one once it has been seen.
- Every card image has alt text, and reversed cards say so in words as well as by rotation.

## Words

The Marseille should have words written for the older pattern of cards. Kerry and Claude are both looking. Until one is found, McElroy's stand in, so the build needn't wait. Keep the words apart from the deck, so that they can be swapped.

### Leads for a Marseille text

None of these has been read yet. All need checking for coverage of the 78 cards, reversed meanings, and rights.

| Lead                                                                  | Why                                                                                                                                       | Check                                                        |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| S. L. MacGregor Mathers, _The Tarot_ (1888)                           | **Best lead.** In English, and older than the Rider-Waite-Smith deck. Believed to give short upright and reversed meanings for every card | sacred-texts.com and globalgreyebooks.com host it            |
| Papus, _The Tarot of the Bohemians_ (English editions from the 1890s) | The Library of Congress lists its 1896 edition as free to use                                                                             | Heavy on Kabbalah; may not suit a short reading              |
| Papus, _Le Tarot divinatoire_ (1909)                                  | Written for divination                                                                                                                    | In French; recent English versions are probably in copyright |
| Eudes Picard, _Manuel synthétique et pratique du Tarot_ (1909)        | Gives the minor cards a system of their own                                                                                               | In French; the 2022 English version is probably in copyright |

Jodorowsky and Costa's _The Way of Tarot_ is in copyright and can't be used.

### For now: McElroy

The source is Mark McElroy's _A Guide to Tarot Card Meanings_, in `mcelroy-source.json` beside this file, from `dariusk/corpora`. It has all 78 cards, with no gaps or repeats. Each has keywords, a light side, a shadow side and fortune-telling lines.

- **Rights.** A search result quotes McElroy's [own listing](https://markmcelroy.gumroad.com/l/xYra) saying he has released the text-only version into the public domain. Open the page to confirm. Credit him in Gratitude anyway.
- **Light and shadow are not upright and reversed.** The source doesn't tie them to a card's orientation, so that link is ours to make. An upright card leads with its light and a reversed card with its shadow. Both sides can always be read.
- **Fortune-telling lines wait behind their own tap.** They predict rather than reflect ("Pregnancy is in the cards", "General gloom and doom"), so nobody should meet them without asking.
- **Edit the gendered wording.** It is in 23 of the 160 fortune-telling lines, 4 of the 484 light lines and none of the shadow lines. Review the few that mention diets or depression. Say in the credits that the text was edited.
- **Names.** The source says "The Papess/High Priestess" and "The Pope/Hierophant", so it bridges both traditions. Each deck shows its own title.

Waite's _The Pictorial Key to the Tarot_ (1910) is a possible second voice later, chosen in Config the way Wilhelm and Manpo are.

## The assets

They are in `~/house/floor/TarotCards-main` on Kerry's computer, and haven't been looked at yet. The name matches the public repository `mixvlad/TarotCards`, which describes itself as public-domain decks including Rider-Waite, Sola Busca and Marseille, and lists an MIT licence. That match is a guess.

To confirm before building:

- Which decks are there, and whether each has all 78 cards and a back
- Image size, format and file naming
- The source and rights of each deck's scans, not only of the repository. Modern restorations, such as Camoin-Jodorowsky or Flornoy's, have rights of their own. Ben-Dov's CBD restoration of Conver is said to be CC BY-NC-SA 3.0, which would rule out commercial use; this is unconfirmed

## Order of work

Each step is its own pull request, and leaves the site working.

1. Journal and cache learn about draws. Nothing visible changes.
2. Deck and meaning data, image pipeline, `/cards` and `/cards/:id`.
3. The draw: choice of oracle, spreads, shuffle and reading.
4. Config switch for reversals, credits in Gratitude, and a word about tarot in About.

## Done when

- A newcomer can ask, draw three cards, read them and find them in the journal.
- Existing journals open unchanged, and Yì works as before.
- Asking the same question of both oracles, or twice of the cards, keeps every reading.
- No page scrolls sideways at 320px wide.

## Decided

- Tarot lives inside Nameless.
- Marseille first, ideally Conver's of 1760. Rider-Waite-Smith may follow.
- A turned card shows its picture first, and words on a tap.
- A reversed card leads with its shadow. Light and shadow are both always available.

## To decide

- **Which Marseille text?** See the leads above.
- **Reversals** on by default? Suggested: yes.
