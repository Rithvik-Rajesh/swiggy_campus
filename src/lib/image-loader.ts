const CDN = 'https://media-assets.swiggy.com/swiggy/image/upload/';

/** next/image loader: Swiggy photos are resized and compressed by Swiggy's own CDN. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith(CDN)) return src;
  return `${CDN}fl_lossy,f_auto,q_auto,w_${width}/${src.slice(CDN.length)}`;
}
