# Tarot in Nameless

Status: steps 1 to 4 are built. See the order of work below.

Nameless becomes a house with two oracles. Both answer the same question, in the same place, and write to the same journal. Yì stays as it is.

## What a guest does

1. **Asks.** The Oracle page keeps its one question, "What do you wonder?", and below it a pair of equal buttons, _Ask Yī_ and _Draw cards_. Enter leads to the pair without choosing.
2. **Chooses a spread.** One card, or three.
3. **Shuffles and draws.** The deck shuffles until the guest stops it, then they tap to turn each card over.
4. **Looks, then reads.** A turned card shows only its picture, name and place in the spread. A tap brings the words: keywords, then light and shadow, with shadow first when the card is reversed. Both are always there to read. One more tap opens _Fortune says…_, for whoever wants the carnival tent. A link leads to the card's own page.
5. **Moves on.** The reading is saved as the last card turns. _New Draw_ starts again without asking. The journal offers Undo on delete, as it does now.

Coming back to the Oracle mid-draw resumes it, as it does mid-cast.

## First version

| In                                           | Later                                             |
| -------------------------------------------- | ------------------------------------------------- |
| Three decks of 78 cards, chosen in Config    | More decks                                        |
| Spreads of one, three, seven and ten cards   | More spreads                                      |
| Drawing on screen                            | Entering a draw from a deck in the hand           |
| Reversed cards, always                       | A choice of translator or author for the meanings |
| A page for each card, and a grid of them all | Links between cards and hexagrams                 |

Three cards read as _Past, Present, Future_ by default.

## The cards

- Ids come from names, never numbers: `strength`, `justice`, `ace-of-cups`. Decks disagree about numbers. Rider-Waite-Smith has Strength at 8 and Justice at 11, and Marseille swaps them.
- So each card keeps its identity and meaning in one place, and each deck supplies its own numbers, titles and pictures.

The types are in `src/schema.ts`. A deck file and a words file are separate, keyed by the same 78 ids:

```ts
interface Deck {
	id: string;
	name: string;
	words: string; // id of the words that go with it
	source: string; // its own page, linked to from the footer
	credit: string; // shown in Gratitude; [links](https://like.this) work in it
	back: string; // like a card's image
	sizes: [width: number, height: number][]; // smallest first
	cards: {
		[cardId: string]: {
			number: string; // '' where the card has none
			title: string;
			printed?: string; // what the card itself says, if it isn't the title
			image: string; // '/cards/marseille/fool', to which '-293.webp' is added for each width
		};
	};
}

interface CardWords {
	id: string;
	name: string;
	source: string; // its own page, linked to from the footer
	credit: string;
	cards: {
		[cardId: string]: {
			keywords: string[];
			light: string[]; // one entry is shown as a paragraph, more as a list
			shadow: string[]; // empty where a card says much the same upside down
			fortune: string[];
			message?: string;
		};
	};
}

interface Spread {
	id: string;
	name: string;
	places: Place[]; // cards are dealt in this order
}

interface Place {
	name: string; // 'Past'
	column: number; // from 1
	row: number; // from 1
	crossing?: boolean; // lies sideways over the card already there
}
```

### Adding a deck

1. Put its pictures in `public/cards/<deck>/`, named `<card id>-<width>.webp`, with the back among them and a licence notice.
2. Add its deck and words files under `src/data/tarot/`, and import both into the two lists at the top of `src/composables/cards.ts`.
3. `deck` in that file is the only place that chooses a deck. Everything else follows it. It reads the choice made in Config, which lists every deck in the file.

A deck's cards are shown in the order of its file. The heading for each suit comes from the title of its ace, so "Ace of Pentacles" gives "Pentacles".

## The draw

- Shuffle all 78 with Fisher-Yates, using `crypto.getRandomValues`, and deal from the top. No card can appear twice in a reading.
- Each card has an even chance of landing upside down.
- The shuffle happens once, when the guest stops the deck. The cards are dealt face down and cached with their deck and moment, so leaving and coming back finds the same cards, turned or not. They can be turned in any order.

### Reading a spread

Nothing on the page moves while cards are turned and read: the table keeps one height, and the cards are sized to fit in it (`src/composables/table.ts`).

- **On a wide screen**, all the cards are on the left and the words for one of them are on the right, in a box that scrolls.
- **On a phone** there are two views. One has every card in its place, face up or face down. The other has one card at a time, as large as will fit, on whichever side it was left: its back, its face or its words. Tap to turn a card over, tap it again to see it up close, and tap that for its words. Swipe or use the arrows to go between cards. Pinch in, or press _All the cards_, for the whole spread.

### Each deck's colours

Each deck has a theme of its own, drawn from its back: cobalt dots on pale blue for the Marseille, blue roses and lilies on cream for Smith-Waite, and teal waves with gold seams for Soimoi. `Page` takes the deck's id as `theme` and wears it wherever that deck's cards are out. The room's own theme comes back on every other page, and isn't changed.

There are two lists of themes, and nothing is in both (`src/constants.ts`). `THEMES` are for the Changes and the rest of the house. `CARD_THEMES` are for the cards. Each has its own row in Config. The cards' theme follows the deck until another is chosen (`card_theme` in localStorage), and choosing a deck makes it follow again.

An entry's title in the Journal opens its reading again on the Oracle. A reading that wasn't finished is set aside meanwhile, and comes back once the old one is cleared.

The cards lie on velvet: cobalt, oxblood and deep teal. Words go on a panel of paper on top of it, which has colours of its own (`.telling, .card-reading section` in each theme). The velvet is one set of three grey sheets (`velvet-*.webp`), tinted by each theme's `--cloth`. They are laid over each other at sizes with no common measure, so the repeat can't be seen.

Each deck has its own type too. The Marseille's is IM Fell DW Pica, and the Smith-Waite's is Modern Antiqua over Caudex, both chosen by holding them against the lettering on the cards. The Soimoi has no lettering to match, so Kaisei Decol is a matter of taste. All are under the SIL Open Font License, with their licences in `public/fonts`.

A new deck needs a file in `src/assets/styles/themes`, named for its id, and a backdrop in `public/bg/decks`. The Marseille and Soimoi backdrops were drawn for Nameless, after the backs. Smith-Waite's is cut from the back itself, which is in the public domain.

### Adding a spread

Add it to the list in `src/composables/spreads.ts`, with a hint, and a name, meaning, column and row for each place. Nothing else has to change: choosing, dealing, turning, the journal and resuming all follow it. Keep to four columns, since names get cramped beyond that on a 320px phone. The larger spreads, and where their places come from, are in `SPREADS.md`.

On a wide screen the cards, the words and, for spreads of more than one row, a full-size picture of the card being read sit side by side with their tops level. What to do next goes right under the cards. The card's name links to its own page. The Yì's help stays hidden while cards are out.

## The journal

`Roll` is built around a six-digit toss. It gains four optional fields, so old entries stay valid untouched:

```ts
oracle?: 'yi' | 'tarot'; // missing means 'yi'
spread?: string;
draw?: { card: string; reversed: boolean }[];
deck?: string;
```

Soimoi is the deck in use until another is chosen.

A reading keeps the deck it was drawn from. Changing decks in Options leaves old readings as they were, and their links open the card in its own deck. The deck button shows the reading on the Oracle through another deck: the same cards in the same places and the same way up, with that deck's pictures and words. The journal keeps the deck it was drawn from, and opens it in that one again.

Places in today's code that assume a toss and have to change:

- `addRoll` in `src/store/rolls.ts` treats the same question and toss as a duplicate. Tarot readings have no toss, so a question asked twice would lose its second reading. It must compare the draw too, and the moment it was made: one card drawn twice for the same question has a 1 in 156 chance of matching exactly, and both readings count.
- `Journal.vue` draws six lines and links to hexagrams for every entry. Tarot entries need their own layout.
- `removeRoll` in `Journal.vue` decides whether the deleted reading is still open on the Oracle by comparing question and toss. Same fix.
- `cached` in `src/store/cache.ts` holds the reading in progress, and needs `oracle`, `spread`, `draw` and `moment`. Step 3 must cache the moment of the draw and save the reading with that same moment.

## Getting around

- New pages: `/cards` for the grid and `/cards/:id` for one card, mirroring `/changes`.
- The menu holds the four ways in: Oracle, Decks, History and Options. About, Gratitude, Feedback and Donate are at the foot of every page. Decks leads to the grids, where _Changes_ and _Cards_ share a switch at the top.

## Pictures

- Two WebP sizes per card, named by each deck. Ideally about 300px and 800px wide; the Marseille has 147px and 293px, since his originals stop there. Target: under 8 MB for the whole deck. The Marseille comes to 4.8 MB on disk.
- Load cards as they near the screen, by the browser's own lazy loading. Chrome looks far ahead: a phone-sized window fetched the whole grid in the small size. Keep them out of the app's initial offline download, and cache each one once it has been seen.
- Every card image has alt text, and reversed cards say so in words as well as by rotation.

## Words

Chosen for the Marseille: **Yoav Ben-Dov's short interpretations**, written for his own restoration of Conver. Mathers was the runner-up, and McElroy's words now go with the Soimoi deck. Keep the words apart from the deck, so that they can be swapped.

### Ben-Dov, chosen

Read in full on 2027-01-01 at [cbdtarot.com](https://cbdtarot.com/the-cards/short-interpretations/). Dr. Yoav Ben-Dov (1957-2016) made the CBD ("Conver - Ben-Dov") Tarot de Marseille.

- **Coverage.** All 78 cards, in English, each with upright lines and an "Inverse" entry. The 22 trumps also have a one-line message ("Message: act from the guts."). On 16 minor cards the inverse is only "similar". The Three of Swords has both a real inverse and a stray "similar".
- **Fit.** Written for this pattern: Justice 8, The Force 11, card 13 "(no name)", The Fool unnumbered. Suits are wands, cups, swords and coins.
- **Inverse is close to our shadow.** He says that without reversed cards "the "inverse" sections can be taken as negative aspects of the card". So upright as light and inverse as shadow nearly fits what we decided. "Similar" needs a design answer.
- **Review some lines.** A few trumps mention sexual abuse, depression or a past death.
- **Rights: CC BY-NC-SA 3.0**, for texts and card pictures alike, by [his own terms](https://cbdtarot.com/about/share-and-use/): "you can use my texts and the CBD Tarot de marseille card pictures without special permission or payment, as long as you don't sell them for money, and provided that you give the appropriate credit and link to this site". He names "online reading app" as an example of use.
- **What that asks of us.** Credit him with a link, and name the licence. Anything we adapt from his text or pictures carries the same licence, so keep them in their own folder with a notice, apart from the MIT code. Nameless can't sell them. The site has Ko-fi tip links; tips aren't sales, but whether they count as commercial use is a judgement call, so keep them off the tarot pages.

### Mathers, the runner-up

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

Searches for an openly licensed text in French found none. The French pages that turned up were commercial or fortune-telling sites with no open licence shown in the results.

| Lead                                                                                                             | Finding                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Papus, _The Tarot of the Bohemians_ ([1896 English edition](https://archive.org/details/tarotofbohemians00papu)) | Read its fortune-telling lessons. They cover all 78 cards, but most number cards follow a formula ("Opposition to this commencement"), trumps get a word or two, and no reversed meanings are given. Justice is 8 and Strength 11. Second choice. |
| Papus, _Le Tarot divinatoire_ (1909)                                                                             | Not read. Not found by title search on archive.org.                                                                                                                                                                                               |
| Eudes Picard, _Manuel synthétique et pratique du Tarot_ (1909)                                                   | Not read. Not found by title search on archive.org.                                                                                                                                                                                               |

Jodorowsky and Costa's _The Way of Tarot_ is in copyright and can't be used.

### McElroy, chosen for Soimoi

The source is Mark McElroy's _A Guide to Tarot Card Meanings_, in `mcelroy-source.json` beside this file, from `dariusk/corpora`. It has all 78 cards, with no gaps or repeats. Each has keywords, a light side, a shadow side and fortune-telling lines.

- **Rights.** Confirmed on 2027-01-01. McElroy's [own listing](https://markmcelroy.gumroad.com/l/xYra) says: "While author Mark McElroy has released the text-only version of this book into the public domain, purchasing this easy-to-read version supports his work". The release covers the text, not the illustrated edition. Credit him in Gratitude anyway.
- **Light and shadow are not upright and reversed.** The source doesn't tie them to a card's orientation, so that link is ours to make. An upright card leads with its light and a reversed card with its shadow. Both sides can always be read.
- **Fortune-telling lines wait behind their own tap.** They predict rather than reflect ("Pregnancy is in the cards", "General gloom and doom"), so nobody should meet them without asking.
- **Edit the gendered wording.** It is in 23 of the 160 fortune-telling lines, 4 of the 484 light lines and none of the shadow lines. Review the few that mention diets or depression. Say in the credits that the text was edited.
- **Names.** The source says "The Papess/High Priestess" and "The Pope/Hierophant", so it bridges both traditions. Each deck shows its own title.

Waite's _The Pictorial Key to the Tarot_ (1910) is a possible second voice later, chosen in Config the way Wilhelm and Manpo are.

## The assets

### CBD Tarot de Marseille, downloaded and checked

From [Ben-Dov's download page](https://cbdtarot.com/download/), under the same CC BY-NC-SA 3.0 licence as his text. The set could stand in for the folder on Kerry's computer, or be compared with it.

- A complete 78, plus a card back, a blank card and a title card. It is a hand-drawn restoration of Conver's 1760 deck, not a scan. He says he softened the faces.
- We looked at 18 of the 78. They are clean and bright. VIII is La Justice, XI is La Force, XIII has no title, and Le Mat has no number.
- JPEG, 293x567, 9.1 MB in all. There is also a 205x397 set. Files run `a01`-`a22` (trumps, Le Mat last), then `b` wands, `c` cups, `d` coins and `e` swords, each `01`-`14` with the page, knight, queen and king as `11`-`14`.
- **Too small for our 800px target.** 293px is fine for a grid or three cards, and soft on one large card. We found no larger set on his site.

### The folder on Kerry's computer

They are in `~/house/floor/TarotCards-main` on Kerry's computer, and **still haven't been looked at**. The 2027-01-01 session ran in the cloud and couldn't reach that computer. The name matches the public repository `mixvlad/TarotCards`, which describes itself as public-domain decks including Rider-Waite, Sola Busca and Marseille, and lists an MIT licence. That match is a guess. A search summary of that repository says its Marseille deck comes from Wikimedia Commons with historical trump numbering, and that a `SOURCES.md` records sources. We haven't read it, and it doesn't name Conver.

To confirm before building:

- Which decks are there, and whether each has all 78 cards and a back
- Image size, format and file naming
- The source and rights of each deck's scans, not only of the repository. Modern restorations, such as Camoin-Jodorowsky or Flornoy's, have rights of their own. Ben-Dov's CBD restoration of Conver is said to be CC BY-NC-SA 3.0, which would rule out commercial use; this is confirmed above

## Third deck: Smith-Waite

Pamela Colman Smith drew it, A. E. Waite directed it and Rider published it in 1909. Rider-Waite, Smith-Waite and Rider-Waite-Smith are all the same deck. The words are Waite's, from _The Pictorial Key to the Tarot_, part III.

- **The pictures** are Wikimedia Commons' Geldard set, marked PD-old-70, from `mixvlad/TarotCards` at `1017b5b`. That repository's earlier set, and Kerry's `rider-waite.zip` from September 2025, are not the same: its `SOURCES.md` says they were Steve Phillips' restorations, "**not** in the public domain" and "mistakenly labeled as such". Don't use those.
- **The name.** U.S. Games Systems has registered "Rider-Waite" as a trademark, and has filed for "Smith-Waite Centennial Tarot". Crediting Smith and Waite by name describes the deck, but get proper advice before using either name to sell anything.
- **Reversed isn't shadow.** Like Mathers, Waite writes some reversals kinder than the upright: the Empress reversed is "Light, truth, the unravelling of involved matters, public rejoicings". So his sides are called Upright and Reversed, set by `sides` in his words file.

## Order of work

Each step is its own pull request, and leaves the site working.

1. Journal and cache learn about draws. Nothing visible changes.
2. Deck and meaning data, image pipeline, `/cards` and `/cards/:id`. Credits are in Gratitude, which the footer links to. The footer names the deck, the words and the theme in use, and links to where they came from.
3. The draw: choice of oracle, spreads, shuffle and reading.
4. Smith-Waite, the Horseshoe and the Celtic Cross. Wirth's cross may follow (see `SPREADS.md`).
5. A word about tarot in About. Kerry wants to think about this one. Gratitude already has its credits.

## Done when

- A newcomer can ask, draw three cards, read them and find them in the journal.
- Existing journals open unchanged, and Yì works as before.
- Asking the same question of both oracles, or twice of the cards, keeps every reading.
- No page scrolls sideways at 320px wide.

## Decided

- Tarot lives inside Nameless.
- Marseille first: Ben-Dov's CBD restoration of Conver's 1760 deck, with his own meanings, both under CC BY-NC-SA 3.0. Rider-Waite-Smith may follow.
- Soimoi is the second deck: Mike Koz's pictures (CC BY 4.0, made with a generative image model) with McElroy's words, whose gendered lines are edited. Pictures and words change together.
- Sixteen Marseille number cards look the same upside down, and are never dealt reversed: Wands Two to Ten, Swords Two and Eight, Coins Five, Six, Eight, Nine and Ten. They were picked by eye and are listed under `symmetric` in its `deck.json`. Older journal entries keep what they say. Ben-Dov also gives one reading to 16 cards, and 14 are the same. He has the Ace and Two of Coins where we have the Five and Six of Wands.
- Reversals are part of the draw, with no switch in Config. A guest who ignores them still finds both light and shadow on every card.
- A turned card shows its picture first, and words on a tap.
- A reversed card leads with its shadow. Light and shadow are both always available, except on the 16 cards where Ben-Dov's inverse is only "similar". Those have no shadow and say so.

## To decide
