import Image from "next/image";
import { TEMPLATE_THUMBNAILS } from "@/lib/template-thumbnails";
import type { TemplateId } from "@/lib/types";

export function TemplateThumbnailImage({
  id,
  sizes,
  eager = false,
  preload = false,
}: {
  id: TemplateId;
  sizes: string;
  eager?: boolean;
  preload?: boolean;
}) {
  const image = TEMPLATE_THUMBNAILS[id];
  if (!image) return null;

  return (
    <Image
      src={image}
      alt=""
      fill
      sizes={sizes}
      placeholder="blur"
      preload={preload}
      loading={eager ? "eager" : "lazy"}
      className="object-cover object-top"
    />
  );
}
