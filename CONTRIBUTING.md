# Contributing

Light Patterns is a folder of markdown, reviewed in pull requests.

## The folder

```text
src/content/patterns/<slug>/
  index.md
  figure.svg
  example.html
  clip.mp4
```

The slug is the URL (`/patterns/<slug>`): lowercase words separated by hyphens, with no nested folders. Every image, video, and HTML example used by the entry sits in that folder.

```bash
npm run new-pattern -- your-slug
```

## Front matter

`templates/pattern/index.md` is the record. The build rejects an entry when a required field is missing, an image points outside the folder, or two entries share an `order`.

`status` is the publish switch:

- `draft` is for writing. `npm run dev` shows it with a banner. The public build does not.
- `in-review` is what you set on the pull request. It stays out of the catalog. A preview host can build those pages with `PATTERN_PREVIEW=1`.
- `published` is set by a maintainer when the entry should go live. Merging an `in-review` entry does not list it.

`tags` are `attention`, `choice`, `money`, `language`, `consent`, `account`, and `ads`. Adding a tag means updating `src/lib/tags.ts` in the same pull request.

`related` is a list of other slugs in this catalog.

## The explanation

Write markdown after the front matter. Start headings at level two.

```markdown
![Two actions of equal size](./dialog.svg "Accept and decline share one row.")
```

The bracket text is the description. The quoted text is the caption. Remote images fail the build.

Directives sit on their own lines. Close a callout with `:::`.

```markdown
:::note
A short aside.
:::

:::watch
A place this pattern gets confused with another.
:::

::example{src="./example.html" title="Try the dialog"}
::video{src="./clip.mp4" caption="Canceling takes one screen"}
::youtube{id="VIDEO_ID" title="What the viewer will see"}
::vimeo{id="123456789" title="What the viewer will see"}
::embed{src="https://codepen.io/team/embed/slug" title="A demo"}
```

`::example` inlines the HTML into a sandboxed frame. Keep the example self-contained. `::video` is served from the pattern folder. YouTube, Vimeo, and CodePen are the only outside embeds.

## Pull requests

1. Set `status` to `in-review`.
2. Run `npm run check:embeds` and `npm run build`.
3. Open the pull request. The template carries the checklist.
4. A maintainer sets `status` to `published` before merging if the entry should appear in the catalog.

Write in your own words. Submit images and recordings only when you made them or you have the right to offer them under CC BY 4.0. A diagram you drew is the usual way to show an interface. A screenshot of someone else’s product usually is not.

Suggestions that are not an entry yet can be a GitHub issue, using the “Propose a pattern” form. The catalog entry still arrives as a pull request.

## License

Pattern text and media are CC BY 4.0 (`LICENSE-CONTENT`). Code is MIT (`LICENSE`).
