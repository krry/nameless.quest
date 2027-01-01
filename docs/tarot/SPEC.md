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

Recommended for the Marseille: **Mathers, _The Tarot_ (1888)**. Kerry hasn't chosen yet, and McElroy's words stand in until then. Keep the words apart from the deck, so that they can be swapped.

### Mathers, the best candidate

The essay and all the meanings were read on 2027-01-01 (not his spreads or rules of play) in [an archive.org text](https://archive.org/stream/andrew.chumbleyazoetia/S.%20L.%20MacGregor%20Mathers%20-%20The%20Tarot_djvu.txt), from an upload that doesn't say where its copy came from.

- **Coverage.** All 78 cards, no gaps or repeats, and every one has an upright and a reversed meaning. They are short: a handful of words each way.
- **Trumps match the Marseille pattern.** Justice is 8, Strength is 11, and his table gives French titles beside the English (Le Bateleur, La Papesse, La Force, Le Maison-Dieu). The Fool is 0 and sits between 20 and 21. His table names 13 as Death, "La Mort". Compare these with the titles on our own pictures.
- **Suits map one to one.** Sceptres are batons, pentacles are deniers (coins); cups and swords are the same.
- **It wasn't written for a French pack.** He calls the Italian packs "decidedly the best for divination and practical occult purposes, and I shall, therefore, use them as the basis of the present treatise." He finds French packs since Etteilla "not so well adapted for occult study". So this is a text for the older pattern, not for Conver's deck.
- **Etteilla is in it.** Mathers says his _additional remarks_ on some cards are "chiefly taken from Etteilla". He doesn't say where the main list comes from. Papus wrote that the book "contains nothing very original".
- **Reversed is not shadow.** Some reversals are kinder than the upright: Death reversed is "Death just escaped, Partial change, Alteration for the better", and the Four of Sceptres reversed is "Prosperity, Success, Happiness, Advantage". With Mathers, show upright and reversed as he wrote them, not as light and shadow. That changes the `Card` shape and the decision below.
- **Edit with care.** Court cards sort people by complexion ("A dark Man", "A fair Woman"), and some lines are harsh ("A Bad Woman, ill-tempered and bigoted"). Say in the credits if anything is changed.
- **Rights.** Published in 1888, and Mathers died in 1918, so the text should be in the public domain. That is reasoning from dates, not a notice we found.
- **Half checked against print.** S. C. Gould's _Notes and Queries_ reprinted the essay in [July and August 1893](https://archive.org/details/miscellaneousno02unkngoog). We compared its trump numbering (Justice 8, Strength 11) and its description of each trump by eye, and they agree apart from small wording changes. We found no reprint of the list of 78 meanings in that volume, so **the meanings themselves rest on one unsourced copy**.
- **Proofread before shipping.** That copy has scanning errors ("Queen of Pentodes", "Voilence"). We found no scan of the 1888 printing. sacred-texts.com blocked automated reading, and the globalgreyebooks.com PDF link we had returned 404. Compare it with [the sacred-texts page](https://sacred-texts.com/tarot/mathers/mtar03.htm) in a browser.

### The other leads

| Lead                                                                                                             | Finding                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Papus, _The Tarot of the Bohemians_ ([1896 English edition](https://archive.org/details/tarotofbohemians00papu)) | Read its fortune-telling lessons. They cover all 78 cards, but most number cards follow a formula ("Opposition to this commencement"), trumps get a word or two, and no reversed meanings are given. Justice is 8 and Strength 11. Second choice. |
| Papus, _Le Tarot divinatoire_ (1909)                                                                             | Not read. Not found by title search on archive.org.                                                                                                                                                                                               |
| Eudes Picard, _Manuel synthétique et pratique du Tarot_ (1909)                                                   | Not read. Not found by title search on archive.org.                                                                                                                                                                                               |

Jodorowsky and Costa's _The Way of Tarot_ is in copyright and can't be used.

### For now: McElroy

The source is Mark McElroy's _A Guide to Tarot Card Meanings_, in `mcelroy-source.json` beside this file, from `dariusk/corpora`. It has all 78 cards, with no gaps or repeats. Each has keywords, a light side, a shadow side and fortune-telling lines.

- **Rights.** Confirmed on 2027-01-01. McElroy's [own listing](https://markmcelroy.gumroad.com/l/xYra) says: "While author Mark McElroy has released the text-only version of this book into the public domain, purchasing this easy-to-read version supports his work". The release covers the text, not the illustrated edition. Credit him in Gratitude anyway.
- **Light and shadow are not upright and reversed.** The source doesn't tie them to a card's orientation, so that link is ours to make. An upright card leads with its light and a reversed card with its shadow. Both sides can always be read.
- **Fortune-telling lines wait behind their own tap.** They predict rather than reflect ("Pregnancy is in the cards", "General gloom and doom"), so nobody should meet them without asking.
- **Edit the gendered wording.** It is in 23 of the 160 fortune-telling lines, 4 of the 484 light lines and none of the shadow lines. Review the few that mention diets or depression. Say in the credits that the text was edited.
- **Names.** The source says "The Papess/High Priestess" and "The Pope/Hierophant", so it bridges both traditions. Each deck shows its own title.

Waite's _The Pictorial Key to the Tarot_ (1910) is a possible second voice later, chosen in Config the way Wilhelm and Manpo are.

## The assets

They are in `~/house/floor/TarotCards-main` on Kerry's computer, and **still haven't been looked at**. The 2027-01-01 session ran in the cloud and couldn't reach that computer. The name matches the public repository `mixvlad/TarotCards`, which describes itself as public-domain decks including Rider-Waite, Sola Busca and Marseille, and lists an MIT licence. That match is a guess. A search summary of that repository says its Marseille deck comes from Wikimedia Commons with historical trump numbering, and that a `SOURCES.md` records sources. We haven't read it, and it doesn't name Conver.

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

- **Which Marseille text?** Recommended: Mathers, once proofread.
- **If Mathers, what does a reversed card lead with?** Recommended: his own reversed meaning, with the upright still a tap away. This would replace "leads with its shadow" for this text only.
- **Reversals** on by default? Suggested: yes.
