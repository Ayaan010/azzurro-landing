import images from '../lib/images.json';

const BASE = `${import.meta.env.BASE_URL}img/`;

/** URL of one generated size of a local photo (see scripts/images.mjs). */
export const imageUrl = (name, width = 1200) => {
  const { widths } = images[name];
  return `${BASE}${name}-${widths.find((w) => w >= width) ?? widths.at(-1)}.webp`;
};

/** Responsive local photo: srcset from the generated sizes, intrinsic width/height to avoid layout shift. */
export function Img({ name, alt, sizes = '100vw', priority = false, ...rest }) {
  const { w, h, widths } = images[name];
  return (
    <img
      src={imageUrl(name, 800)}
      srcSet={widths.map((x) => `${BASE}${name}-${x}.webp ${x}w`).join(', ')}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      {...rest}
    />
  );
}
