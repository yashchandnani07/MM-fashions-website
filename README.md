# MM Fashions

Static catalogue site: hero, category grid and a photo gallery per category.

## Changing photos

1. Put `.jpg`, `.png` or `.webp` files in `images/<category>/`. The first file by name is the category cover.
2. Run `node build.mjs` to regenerate the HTML pages.
3. Commit and push to `main`. Vercel deploys it.

The current photos are Unsplash samples. Edit page text in `build.mjs`, not in the generated HTML.

The "looks" photos on the homepage are listed by path in `build.mjs`; update them if you rename files.
