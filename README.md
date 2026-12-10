# Light Patterns

An open catalog of interface patterns that leave a choice intact. Each entry answers a [deceptive pattern](https://deceptive.design/types/browse/) with a specific move: what to do, what to keep out, a short explanation, and the pictures beside the words.

The site is meant for [lightpatterns.dev](https://lightpatterns.dev). Point [lightpattern.dev](https://lightpattern.dev) at the same build and redirect it there.

## Run it

Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`. `npm run check:embeds` checks the markdown directives.

## Add a pattern

An entry is a folder:

```text
src/content/patterns/plain-decline/
  index.md
  figure.svg
  example.html
```

`index.md` is structured front matter plus the explanation. Images use ordinary markdown and have to live in that folder. Callouts, sandboxed HTML examples, video, and a few embeds use directive blocks. The publish switch is `status`:

| Status | Where it appears |
| --- | --- |
| `draft` | On your machine, with `npm run dev` |
| `in-review` | In the pull request. Preview builds can set `PATTERN_PREVIEW=1` |
| `published` | In the public catalog |

```bash
npm run new-pattern -- your-slug
```

Open a pull request when `status` is `in-review`. A maintainer sets `published` to put it on the site. The field list, the directive syntax, and the review rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

If this checkout is not yet the GitHub remote you want, set `repo` in `src/config.ts`. Edit links and the contribute page use that URL.

## License

Code is [MIT](LICENSE). Pattern text and media in `src/content/` and `templates/pattern/` are [CC BY 4.0](LICENSE-CONTENT).
