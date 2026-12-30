export default {
  // Where the scripts and styles of a deploy are. Rewindkey fills it in.
  assetPrefix: process.env.REWINDKEY_PAGES_ASSETS_BASE || undefined,
  images: { unoptimized: true },
};
