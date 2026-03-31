# FluidGallery

A React component for responsive image galleries — for people who like to scroll.

Landscape images take full width. When a landscape and portrait image appear consecutively, they are placed side by side, sized so both render at the **same height**. The pairing alternates sides for visual rhythm.

---

## Installation

```bash
npm install fluid-gallery
```

React 16.8 or later is required as a peer dependency.

---

## Usage

```jsx
import FluidGallery from 'fluid-gallery';

const images = [
  { src: '/photos/canyon.jpg',   width: 1024, height: 687,  alt: 'Canyon at sunrise' },
  { src: '/photos/portrait.jpg', width: 620,  height: 1024, alt: 'Street portrait' },
  { src: '/photos/skyline.jpg',  width: 1024, height: 687,  alt: 'City skyline' },
  { src: '/photos/flowers.jpg',  width: 620,  height: 1024, alt: 'Wildflowers' },
];

function App() {
  return <FluidGallery images={images} margin={2} />;
}
```

---

## Props

| Prop        | Type       | Default | Description |
|-------------|------------|---------|-------------|
| `images`    | `Image[]`  | `[]`    | Array of image descriptors (see below). |
| `margin`    | `number`   | `0`     | Gap in pixels between paired images and below every image. |
| `className` | `string`   | —       | CSS class applied to the outer container `div`. |
| `style`     | `object`   | —       | Inline styles merged onto the outer container `div`. |

### Image descriptor

Each entry in the `images` array must have the following shape:

```ts
{
  src: string;     // Image URL
  width: number;   // Intrinsic pixel width of the image
  height: number;  // Intrinsic pixel height of the image
  alt?: string;    // Alt text (recommended for accessibility)
}
```

`width` and `height` are the **intrinsic dimensions** of the source file. They are used purely for aspect-ratio calculations and do not constrain the rendered size — images always fill the width of their container.

---

## Examples

### Basic gallery

```jsx
<FluidGallery images={images} />
```

### With a gap between paired images

```jsx
<FluidGallery images={images} margin={4} />
```

### Fixed-height scrollable container

```jsx
<FluidGallery
  images={images}
  margin={2}
  style={{ height: 480, overflowY: 'auto' }}
/>
```

### With a CSS class for custom styling

```jsx
<FluidGallery images={images} className="my-gallery" />
```

```css
.my-gallery {
  max-width: 1024px;
  margin: 0 auto;
  background: #000;
}
```

---

## How it works

Images are processed in order. Starting from the second image, each image is compared against its predecessor:

- **Both landscape** — each image takes 100 % width, stacked vertically.
- **One or both portrait** — the pair is sized proportionally so both images render at the **same height**, then floated side by side. The side on which the portrait image appears alternates with each successive pair.

After a successful pairing, the next image is treated as a new "first" image (full width), and the process repeats.

The width split formula is:

```
elPercent = w / (w + pW × (h / pH)) × 100
```

where `w`/`h` are the current image dimensions and `pW`/`pH` are the previous image dimensions.

---

## Migrating from v1 (jQuery plugin)

### v1 — jQuery plugin

```html
<div id="gallery">
  <div class="img-container">
    <img src="photo1.jpg" width="1024" height="687">
  </div>
  <div class="img-container">
    <img src="photo2.jpg" width="620" height="1024">
  </div>
</div>

<script>
  $('#gallery').fluidGallery({ margin: 2 });
</script>
```

### v2 — React component

```jsx
import FluidGallery from 'fluid-gallery';

const images = [
  { src: 'photo1.jpg', width: 1024, height: 687 },
  { src: 'photo2.jpg', width: 620,  height: 1024 },
];

<FluidGallery images={images} margin={2} />
```

Key differences:

| | v1 jQuery | v2 React |
|---|---|---|
| Image data | `<img>` tags in HTML with `width`/`height` attributes | `images` prop array |
| Layout | Applied imperatively via DOM manipulation | Computed declaratively via `useMemo` |
| Container HTML | Requires manually written `.img-container` wrappers | Rendered by the component |
| Dependency | jQuery | React ≥ 16.8 |

---

## Legacy

The original jQuery plugin is preserved at `src/jquery.fluidgallery.1.0.0.js` for reference.
