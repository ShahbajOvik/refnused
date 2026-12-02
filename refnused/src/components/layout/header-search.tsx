"use client";

import { SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { MAX_QUERY_LENGTH } from "@refnused/database/lib/shop/filters";
import { cn } from "@/lib/utils";

const ROTATE_MS = 2500;

/**
 * The header's search bar: a plain GET form to /shop?q=…, so it works before
 * (and without) JavaScript. With JavaScript the placeholder cycles through
 * the brands in stock ("Search for Samsung"), unless the visitor prefers
 * reduced motion, is typing, or has focused the field.
 */
export function HeaderSearch({
  suggestions,
  id,
  className,
}: {
  /** Names to cycle in the placeholder, e.g. brand names. */
  suggestions: string[];
  /** Unique per instance (there's one for small screens and one for wide). */
  id: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || suggestions.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % suggestions.length),
      ROTATE_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, suggestions.length]);

  const placeholder = suggestions.length
    ? `Search for ${suggestions[index % suggestions.length]}`
    : "Search phones and tech";

  return (
    <form action="/shop" method="get" role="search" className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-foreground"
        aria-hidden
      />
      <input
        id={id}
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={MAX_QUERY_LENGTH}
        required
        placeholder={placeholder}
        onFocus={() => setPaused(true)}
        onBlur={(event) => setPaused(event.currentTarget.value !== "")}
        className="h-11 w-full rounded-full border border-transparent bg-muted pr-4 pl-12 text-base text-foreground placeholder:text-muted-foreground hover:border-border focus-visible:border-ring focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none md:h-12 [&::-webkit-search-cancel-button]:cursor-pointer"
      />
    </form>
  );
}
