<p align="center"><img src="logo.svg" alt="" width="68"></p>
<h1 align="center">PaletteLab</h1>
<p align="center">
  <strong>Turn a picture into a color palette you can use in CSS.</strong><br>
  HEX · RGB · HSL &nbsp; / &nbsp; Local processing &nbsp; / &nbsp; Zero dependencies
</p>
<p align="center">
  <a href="https://teamninja999.github.io/PaletteLab/"><strong>Try PaletteLab ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://github.com/TeamNinja999/PaletteLab/archive/refs/heads/main.zip">Download ZIP</a>
  &nbsp; · &nbsp; <a href="#how-extraction-works">Explore the code</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT license</a>
</p>

[![PaletteLab showing a coastal illustration and its six extracted colors](preview.png)](https://teamninja999.github.io/PaletteLab/)

## Try it with the sample

1. [Open PaletteLab](https://teamninja999.github.io/PaletteLab/) and click the sea to copy a blue pixel. You can also drop in your own JPEG, PNG or WebP file or paste a screenshot.
2. Move **Number of colors** to request three to eight swatches. A simple drawing may yield fewer distinct colors.
3. Switch to **Analogous** or **Complementary**, then click the picture to choose a new base color. These modes generate related colors that may not appear in the original.
4. Select **HEX**, **RGB** or **HSL**. Click a swatch to copy one color, copy the whole list, or use **Export CSS** to download `palette.css`.

## Use the palette

Save the exported file next to your stylesheet. The variables run from dark to light. With the sample palette, you could style a card like this.

```css
@import url("./palette.css");

.card {
  background: var(--color-1);
  color: var(--color-6);
  border-top: 4px solid var(--color-3);
}
```

## How extraction works

- [palette.js](palette.js) samples up to 50,000 pixels, groups similar RGB values, and weights each group by opacity. It runs weighted k-means in Oklab, then picks a sampled color near each cluster center.
- [app.js](app.js) maps pointer coordinates to the original canvas pixels. The picker reads a specific pixel, even if automatic sampling missed it.
- [sample.js](sample.js) draws the coastal scene with Canvas 2D. The sample uses the same extraction code as your own images.

Color extraction is approximate. Fully transparent pixels are ignored. Copied values describe color without alpha. Animated images use the first frame. The app handles one image at a time, up to 40 MB and 32 megapixels.

## Run locally

Extract the ZIP and open `index.html`. No install, server, external fonts or API keys are required. Your images stay in browser memory.

To run the optional [tests](palette.test.js), use `node --test` in the project folder with Node.js 20 or newer.

## More tools

[ImageDiet](https://github.com/TeamNinja999/ImageDiet) compresses and resizes pictures. [RepoTree](https://github.com/TeamNinja999/RepoTree) generates directory trees for project documentation.

## License

[MIT](LICENSE)
