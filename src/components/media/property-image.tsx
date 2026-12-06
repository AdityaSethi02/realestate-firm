"use client";

import Image from "next/image";
import { useState } from "react";
import { Icons } from "@/components/icons";
import { cn } from "@/lib/utils";

interface PropertyImageProps {
  src?: string;
  alt: string;
  className?: string;
  /** Fill parent (absolute inset) vs natural flow */
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
}

function isOptimizableSrc(src: string) {
  try {
    const { hostname, protocol } = new URL(src);
    if (protocol !== "https:" && protocol !== "http:") return false;
    return (
      hostname.endsWith(".supabase.co") ||
      hostname === "images.unsplash.com" ||
      hostname === "localhost"
    );
  } catch {
    return false;
  }
}

export function PropertyImage({
  src,
  alt,
  className,
  fill = true,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
}: PropertyImageProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const optimizable = src ? isOptimizableSrc(src) : false;

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-stone-100 via-stone-50 to-accent-light/30",
        fill && "h-full w-full",
        className,
      )}
      role="img"
      aria-label={alt}
    >
      {showImage && src ? (
        optimizable ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
            onError={() => setFailed(true)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary pasted URLs
          <img
            src={src}
            alt={alt}
            className="absolute inset-0 h-full w-full object-cover"
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
          />
        )
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
          <Icons.House className="h-7 w-7 opacity-50" aria-hidden />
          <span className="text-xs font-medium tracking-wide uppercase">{alt}</span>
        </div>
      )}
    </div>
  );
}
