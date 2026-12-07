"use client";

import NextImage, { type ImageLoaderProps, type ImageProps } from "next/image";

type StorefrontImageProps = Omit<ImageProps, "priority" | "sizes"> &
  (
    | { fill: true }
    | { height: NonNullable<ImageProps["height"]>; width: NonNullable<ImageProps["width"]> }
    | { src: Exclude<ImageProps["src"], string> }
  );

function shopifyImageLoader({ src, width }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("width", String(width));
  return url.href;
}

export function Image({ loader, src, ...props }: StorefrontImageProps) {
  const isShopifyImage = typeof src === "string" && src.startsWith("https://cdn.shopify.com/");

  return (
    <NextImage
      {...props}
      loader={loader ?? (isShopifyImage ? shopifyImageLoader : undefined)}
      sizes="100vw"
      src={src}
    />
  );
}
