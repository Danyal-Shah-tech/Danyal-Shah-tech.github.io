# danyal-shah.vercel.app

My portfolio. At work I build piping tools for a CAD platform. On my own I build pipelines for data and language. So the site is one long pipe: a part is loose at the top, and when you put it back, words start to flow. Yellow ones are Urdu, blue ones are English.

**[Open the site](https://danyal-shah.vercel.app)**

![The first screen: a yellow pipe with one loose elbow, and words waiting in a glass pipe](public/og.png)

## Things that work

- **The loose part.** Drag it, tap it, or press Enter on it. The red wheel stops and starts the words.
- **[Greek or English?](https://danyal-shah.vercel.app/greek-or-english.html)** A text classifier that runs in the browser and shows which letters made it decide. The model comes from [greeklish-english-classifier](https://github.com/Danyal-Shah-tech/greeklish-english-classifier), and a test checks that both give the same answers.
- **[The pipes that vanished](https://danyal-shah.vercel.app/data-loss.html).** A small working model of the hardest bug I have fixed, so you can lose a pipe yourself.
- **[Purza](https://danyal-shah.vercel.app/purza.html).** How my toy machine learned to read numbers drawn with a finger.
- **[Teesra](https://danyal-shah.vercel.app/teesra.html).** How my review reader copes with Roman Urdu spelling, and how I tested it.
- **[Tonos](https://danyal-shah.vercel.app/tonos.html).** How my language engine turns Greeklish into proper Greek, and how I tested it.
- **[Mohar](https://danyal-shah.vercel.app/mohar.html).** How my shop app decides who has gone quiet, and how I tested it.

## How it is built

[Astro](https://astro.build) turns the pages into plain files. There is no framework in the browser: about 5 KB of TypeScript moves the part, the wheel and the words.

The pipes are real 3D models, but nobody has to download a 3D engine. [`art/scenes.js`](art/scenes.js) builds them in three.js, a headless browser takes the pictures once, and the page lays them out with CSS. Each picture is stored as the most see-through layer that gives the right result, so shadows never double where two parts meet.

Words follow a path made of straight runs and quarter circles ([`path.ts`](src/scripts/path.ts)) and move with the Web Animations API, so the page stays smooth while they do.

```
art/            3D parts and the script that takes their pictures
src/data/       everything the site says about me, and the language model
src/components/ sections of the front page and the demos
src/pages/      front page and case studies
src/scripts/    the loose part, the word path, the classifier
tests/          unit tests, and browser tests on desktop and phone
```

## Run it

You need Node 22 or later.

```sh
npm install
npm run dev
```

```sh
npm run check && npm run lint && npm test
npx playwright install chromium
npm run build && npm run test:browser   # every page: accessibility, links, errors, and all the demos
npm run art                             # draw the pipes again (takes a few minutes)
```

Text, photos and certificates are mine. The code is under the [MIT license](LICENSE).
