/**
 * Client-side sizing for the taped photos.
 *
 * Every frame declares an exact pixel size (see PHOTO_SLOTS). Uploads are held
 * to it: a picture that already matches goes straight up, and anything else is
 * offered a centre crop to that exact size. Nothing arbitrary reaches the
 * layout, so no frame can ever be stretched by the picture inside it.
 */

export interface Dimensions {
  width: number;
  height: number;
}

/** Reads a file's natural size without decoding it into the document. */
export function readDimensions(file: File): Promise<Dimensions> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file could not be read as an image'));
    };
    image.src = url;
  });
}

export const sameSize = (a: Dimensions, b: Dimensions) =>
  a.width === b.width && a.height === b.height;

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('That file could not be read as an image'));
    image.src = url;
  });
}

/**
 * Centre-crops and scales to exactly `target`, the way `object-fit: cover`
 * would — so the subject stays put and nothing is squashed. Returns a PNG, the
 * one format every browser can encode losslessly.
 */
export async function cropToExact(file: File, target: Dimensions): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const image = await load(url);

    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not resize that image');

    // The largest source rectangle with the target's aspect ratio, centred.
    const scale = Math.max(
      target.width / image.naturalWidth,
      target.height / image.naturalHeight,
    );
    const sourceWidth = target.width / scale;
    const sourceHeight = target.height / scale;

    context.imageSmoothingQuality = 'high';
    context.drawImage(
      image,
      (image.naturalWidth - sourceWidth) / 2,
      (image.naturalHeight - sourceHeight) / 2,
      sourceWidth,
      sourceHeight,
      0,
      0,
      target.width,
      target.height,
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) throw new Error('Your browser could not resize that image');

    const name = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${name}-${target.width}x${target.height}.png`, {
      type: 'image/png',
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
