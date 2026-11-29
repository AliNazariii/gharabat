# Gharabat

Gharabat is a Persian-language app for exploring how couplets relate in meaning. Its readings, exercises, questions, and answer explanations come from Hamoun Sebti's *Tanasob-e Mafhumi va Gharabat-e Ma'nayi*. The book data and Persian font are bundled with the app. Reading, searching, and playing require no account or API key.

[Open Gharabat on GitHub Pages](https://alinazariii.github.io/gharabat/)

## Explore the book

- **Library.** Read all 297 entries, with each topic's examples and exercises together. Full-text search covers the chapters, questions, answers, and appendices. Selecting a result highlights the matching passage. Search runs in the browser and accounts for common Persian and Arabic letter forms, vowel marks, digits, and half-spaces.
- **Discover.** Follow a connection on the map to see the passage that supports it. Each link identifies whether a verse appears in a topic, an appendix refers to a concept, or the author compares two meanings. *The Life of a Couplet* follows the same verse through different contexts. *Unfold a Couplet* explores alternative readings and the author's commentary. *Disputed Readings* presents questions the author discusses in detail. *Between Two Couplets* shows the evidence for each step along a path.
- **Game.** Browse all 505 numbered questions in 36 sets. Of these, 420 cover interpretation and assessment, and 85 cover reading verse. Scored rounds draw from 476 questions, with no repeats in a round and answer choices in their printed order. The other 29 are available for study alongside the source and the author's explanation. The current round can be resumed in the same browser tab.

## Run locally

Use Node.js 22.13 or later. From the repository root, run the following command and open the [local app](http://127.0.0.1:4173/).

```sh
npm start
```

Use `npm run dev` to restart the server automatically when its code changes. Run `npm test` for the automated tests.

On macOS, you can also double-click the Finder launcher. It starts a background server on port 4387 and opens the app in your browser. The server keeps running after the terminal closes. [Open Gharabat.command](./Open%20Gharabat.command)

## Deploy to GitHub Pages

Select **GitHub Actions** as the publishing source in **Settings → Pages**. Pushes to `main` then test the app, upload `public/` as the site artifact, and deploy it. That directory contains the HTML, JavaScript, stylesheets, book data, and font. The Node.js server is only needed for local use. The deploy job reports the live site URL in the [Actions history](https://github.com/AliNazariii/gharabat/actions).

## Data and source references

| File | Contents |
| --- | --- |
| `public/data/book.json` | Library entries and appendix cross-references. Verified text corrections in `scripts/book_edits.json` preserve the line addresses used by links into the book. |
| `public/data/game.json` | Questions, answer choices, keys, explanations, and references to the question and answer in the library. `scripts/game.py` checks the sets and keys against the book and chapter answer lists. |
| `public/data/discover.json` | Map connections and reading examples. `scripts/discover.py` builds them from the library, question bank, checked readings, and reviewed couplets in `public/data/verses.json`. |

To rebuild the library and discovery data from the chapter-organized Markdown edition, use Python 3.10 or later and run these commands from the repository root.

```sh
python3 scripts/book.py /path/to/pdf_book_konkur_grouped
python3 scripts/game.py
python3 scripts/discover.py
npm test
```

The app serves the Vazirmatn font locally. [Vazirmatn license](public/assets/OFL-Vazirmatn.txt)
