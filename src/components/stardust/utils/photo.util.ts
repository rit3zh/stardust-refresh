import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import type { RefObject } from 'react';

import type { IDustEngine, IPhoto, TPhotoCache } from '../interface';

const decodePhoto = async (module: number): Promise<ImageBitmap> => {
  const asset: Asset = Asset.fromModule(module);
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error('Photo not available');
  return createImageBitmap(await new File(asset.localUri).arrayBuffer());
};

const loadPhoto = (
  engineRef: RefObject<IDustEngine | null>,
  cache: TPhotoCache,
  module: number
): Promise<IPhoto> => {
  const known: Promise<IPhoto> | undefined = cache.get(module);
  if (known) return known;
  const loading: Promise<IPhoto> = decodePhoto(module).then((bitmap: ImageBitmap) => {
    if (!engineRef.current) throw new Error('The GPU is gone');
    return engineRef.current.addPhoto(bitmap);
  });
  loading.catch(() => cache.delete(module));
  cache.set(module, loading);
  return loading;
};

const releasePhotos = (cache: TPhotoCache, keep: number[]) => {
  for (const [module, photo] of cache) {
    if (keep.includes(module)) continue;
    cache.delete(module);
    photo.then(({ texture }: IPhoto) => texture.destroy()).catch(() => {});
  }
};

export { loadPhoto, releasePhotos };
