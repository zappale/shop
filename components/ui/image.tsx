"use client";

import NextImage, { type ImageLoaderProps, type ImageProps } from "next/image";

function shopifyImageLoader({ src, width }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("width", String(width));
  return url.href;
}

export function Image({ loader, src, ...props }: ImageProps) {
  const isShopifyImage = typeof src === "string" && src.startsWith("https://cdn.shopify.com/");

  return (
    <NextImage
      {...props}
      loader={loader ?? (isShopifyImage ? shopifyImageLoader : undefined)}
      src={src}
    />
  );
}
