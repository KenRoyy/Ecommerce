import { PackageIcon } from "@/components/ui/icons";

type ProductImageProps = {
  src: string | null;
  alt: string;
  className?: string;
  imageClassName?: string;
  showLabel?: boolean;
};

export function ProductImage({
  src,
  alt,
  className = "",
  imageClassName = "",
  showLabel = true,
}: ProductImageProps) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-slate-100 via-white to-brand-50 ${className}`}
    >
      {src ? (
        // Imagen de producto; se mantiene simple para no requerir dominios externos.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`h-full w-full object-cover ${imageClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-slate-400">
          <PackageIcon className="h-10 w-10" />
          {showLabel ? (
            <span className="line-clamp-2 text-center text-xs font-medium uppercase tracking-wide text-slate-500">
              {alt}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
