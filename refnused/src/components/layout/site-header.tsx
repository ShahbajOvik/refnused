import {
  BookOpenIcon,
  MapPinIcon,
  RefreshCwIcon,
  SparklesIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { BasketLink } from "@/components/checkout/basket-link";
import { HeaderSearch } from "@/components/layout/header-search";
import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLink } from "@/components/layout/nav-link";
import { orFallback } from "@/lib/shop/load";
import { cachedShopBrands, cachedShopCategories } from "@/lib/shop/queries";
import { loadPublicStores } from "@/lib/stores-cache";
import { cn } from "@/lib/utils";

type HeaderLink = { label: string; href: string; icon?: LucideIcon; highlight?: boolean };

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-lg hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

const navLinkClass =
  "relative inline-flex h-12 shrink-0 items-center gap-2 rounded-md px-3 text-[0.9375rem] whitespace-nowrap text-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-current after:opacity-0 after:transition-opacity hover:after:opacity-100 data-active:font-medium data-active:after:opacity-100";

/**
 * Two-row header: logo, search, help, account and basket on top; a scrolling
 * row of shop categories and site sections below. Categories and brands come
 * from what's in stock (cached, tag "products"/"catalogue").
 */
export async function SiteHeader() {
  const [storeRows, categories, brands] = await Promise.all([
    loadPublicStores(),
    orFallback("header categories", cachedShopCategories, []),
    orFallback("header brands", cachedShopBrands, []),
  ]);
  const stores = storeRows.map(({ slug, name, address, phone, phoneDisplay }) => ({
    slug,
    name,
    address: { town: address.town },
    phone,
    phoneDisplay,
  }));
  const suggestions = brands.map((b) => b.name);

  const shopLinks: HeaderLink[] = [
    { label: "Good deals", href: "/shop?sort=price-asc", icon: SparklesIcon, highlight: true },
    ...(categories.length
      ? categories.map((c) => ({ label: c.name, href: `/shop/category/${c.slug}` }))
      : [{ label: "Shop all", href: "/shop" }]),
  ];
  const siteLinks: HeaderLink[] = [
    { label: "Trade-in", href: "/sell", icon: RefreshCwIcon },
    { label: "Stores", href: "/stores", icon: MapPinIcon },
    { label: "Guides", href: "/guides", icon: BookOpenIcon },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="page-container flex h-16 items-center gap-3 md:h-20 md:gap-8">
        <Logo className="shrink-0" />

        <HeaderSearch
          id="header-search"
          suggestions={suggestions}
          className="hidden max-w-3xl flex-1 md:block"
        />

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            href="/help"
            className="hidden h-11 items-center rounded-lg px-3 font-medium whitespace-nowrap hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:inline-flex"
          >
            Need help?
          </Link>
          <Link
            href="/account"
            aria-label="Account"
            className={cn(iconButton, "hidden md:inline-flex")}
          >
            <UserIcon className="size-6" aria-hidden />
          </Link>
          <BasketLink />
          <MobileNav stores={stores} />
        </div>
      </div>

      <div className="page-container pb-3 md:hidden">
        <HeaderSearch id="header-search-mobile" suggestions={suggestions} />
      </div>

      <nav aria-label="Main" className="page-container">
        <ul className="-mx-3 flex [scrollbar-width:none] items-center overflow-x-auto [&::-webkit-scrollbar]:hidden">
          {shopLinks.map((link) => (
            <HeaderNavItem key={link.href} link={link} />
          ))}
          {siteLinks.map((link, i) => (
            <HeaderNavItem
              key={link.href}
              link={link}
              className={i === 0 ? "ml-auto pl-4" : undefined}
            />
          ))}
        </ul>
      </nav>
    </header>
  );
}

function HeaderNavItem({ link, className }: { link: HeaderLink; className?: string }) {
  const Icon = link.icon;
  return (
    <li className={cn("shrink-0", className)}>
      <NavLink
        href={link.href}
        exact={link.href.includes("?")}
        className={cn(navLinkClass, link.highlight && "text-destructive hover:text-destructive")}
      >
        {Icon ? <Icon className="size-5" aria-hidden /> : null}
        {link.label}
      </NavLink>
    </li>
  );
}
