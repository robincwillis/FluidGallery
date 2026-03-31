import React, { useMemo } from 'react';

function isLandscape(width, height) {
  return width / height > height / width;
}

/**
 * Computes container styles for each image based on the fluid gallery layout algorithm.
 *
 * Images are processed in consecutive pairs. Starting from the second image, each image
 * is checked against its predecessor:
 * - If both are landscape, each image takes full width.
 * - If either is portrait, they are sized proportionally so both appear at the same height,
 *   then floated side-by-side with alternating left/right alignment.
 * After a pairing occurs, the next image is treated as a fresh "first" image (full width).
 */
function computeLayout(images, margin) {
  const items = images.map(() => ({
    width: '100%',
    float: 'none',
    clear: 'both',
    marginBottom: margin,
  }));

  let skip = true;
  let odd = false;

  for (let i = 0; i < images.length; i++) {
    if (skip) {
      skip = false;
      continue;
    }

    const { width: w, height: h } = images[i];
    const { width: pW, height: pH } = images[i - 1];

    const landscape = isLandscape(w, h);
    const pLandscape = isLandscape(pW, pH);

    if (!landscape || !pLandscape) {
      // Calculate percentage widths so both images render at the same height.
      // heightRatio scales the previous image's width to match the current image's height.
      const heightRatio = h / pH;
      const elPercent = (w / (w + pW * heightRatio)) * 100;
      const prevPercent = 100 - elPercent;

      // Alternate the portrait/landscape side on each successive pair.
      let elFloat, prevFloat;
      if (landscape) {
        // current is landscape, previous is portrait
        [prevFloat, elFloat] = odd ? ['right', 'left'] : ['left', 'right'];
      } else {
        // current is portrait
        [prevFloat, elFloat] = odd ? ['left', 'right'] : ['right', 'left'];
      }

      // Remove half a margin from each paired container so the total gap equals `margin` px.
      const halfMargin = margin / 2;
      const prevWidth = margin ? `calc(${prevPercent}% - ${halfMargin}px)` : `${prevPercent}%`;
      const elWidth = margin ? `calc(${elPercent}% - ${halfMargin}px)` : `${elPercent}%`;

      items[i - 1] = { ...items[i - 1], width: prevWidth, float: prevFloat, clear: 'none' };
      items[i] = { ...items[i], width: elWidth, float: elFloat, clear: 'none' };

      skip = true;
      odd = !odd;
    }
  }

  return items;
}

/**
 * FluidGallery renders a responsive scrolling image gallery.
 *
 * Landscape images take full width. When a landscape and portrait image (or two portrait
 * images) appear consecutively, they are placed side by side, sized so they share the
 * same height. The pairing alternates alignment (left/right) for visual rhythm.
 *
 * @param {object[]} images  - Array of image descriptors (see below).
 * @param {number}   margin  - Gap in pixels between paired images and below every image. Default: 0.
 * @param {string}   className - Optional CSS class applied to the gallery container.
 * @param {object}   style   - Optional inline styles merged onto the gallery container.
 *
 * Image descriptor shape:
 *   { src: string, width: number, height: number, alt?: string }
 *
 * `width` and `height` must be the intrinsic pixel dimensions of the image.
 * They are used to compute proportional widths and do not affect rendered size.
 */
function FluidGallery({ images = [], margin = 0, className, style }) {
  const layout = useMemo(() => computeLayout(images, margin), [images, margin]);

  return (
    <div className={className} style={{ overflow: 'hidden', ...style }}>
      {images.map((img, i) => (
        <div
          key={img.src || i}
          style={{ boxSizing: 'border-box', ...layout[i] }}
        >
          <img
            src={img.src}
            alt={img.alt || ''}
            width={img.width}
            height={img.height}
            style={{ display: 'block', width: '100%', height: 'auto' }}
          />
        </div>
      ))}
    </div>
  );
}

export default FluidGallery;
