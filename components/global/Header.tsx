"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CloseIcon,
  HeadsetIcon,
  MenuIcon,
  SearchIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { navLinks } from "@/lib/home-data";
import { useSettingsQuery } from "@/hooks/queries/useSettingsQuery";
import { FALLBACK_SETTINGS } from "@/helpers/settings";
import { ContactFormModal } from "@/components/contact/ContactFormModal";

function isLinkActive(pathname: string, href: string) {
  if (href.startsWith("http")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavUnderline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[4px] w-7 origin-center rounded-full bg-teal-600",
        "transition-[opacity,transform] duration-300 ease-out",
        active
          ? "scale-x-100 opacity-100"
          : "scale-x-75 opacity-0 group-hover:scale-x-100 group-hover:opacity-100",
      )}
    />
  );
}

function ServiceNavDropdown({
  label,
  href,
  items,
  pathname,
}: {
  label: string;
  href: string;
  items: readonly { label: string; href: string }[];
  pathname: string;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active =
    isLinkActive(pathname, href) ||
    items.some((item) => isLinkActive(pathname, item.href));

  return (
    <div
      className="group relative"
      onMouseEnter={() => {
        if (timer.current) clearTimeout(timer.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        timer.current = setTimeout(() => setOpen(false), 1000);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative inline-flex items-center gap-0.5 py-1 text-[16px] xl:text-[13px] desktop:max-[1365px]:text-[14px] 2xl:text-[16px] font-medium text-black transition-colors hover:text-primary",
          active && "text-primary",
        )}
      >
        {label}
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className={cn(
            "size-4 transition-transform duration-300 ease-out",
            open && "rotate-180",
          )}
          fill="none"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <NavUnderline active={active} />
      </button>

      <div
        className={cn(
          "absolute top-full left-0 z-50 pt-2",
          "transition-[opacity,transform,visibility] duration-300 ease-out",
          open
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "pointer-events-none invisible translate-y-1 opacity-0",
        )}
      >
        <div className="min-w-[280px] rounded-md border border-gray-200 bg-white p-2 shadow-[0_16px_40px_rgb(10_12_12/16%)] transition-shadow duration-300">
          {items.map((item) => {
            const itemActive = isLinkActive(pathname, item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block rounded-sm px-4 py-3 text-base text-neutral-800 transition-colors duration-200 hover:bg-teal-50 hover:text-primary",
                  itemActive && "bg-teal-50 text-primary",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: settings = FALLBACK_SETTINGS } = useSettingsQuery();
  const supportPhone = settings.hotline || settings.phone;

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      router.push(`/search?query=${encodeURIComponent(query)}`);
      setSearchQuery("");
      setOpen(false);
    }
  };

  const openQuoteModal = () => {
    setOpen(false);
    setModalOpen(true);
  };

  const isHome = pathname === "/";
  const isCorporateTour =
    pathname.startsWith("/corporate-tour") ||
    pathname.startsWith("/corporate-travel");
  const isHajjUmrahDetails = pathname.startsWith("/hajj-umrah-details");
  const isAbout = pathname.startsWith("/about");
  const isMedical = pathname.startsWith("/medical");
  const isOfferDetails = pathname.startsWith("/offer-details");
  const isPackages = pathname.startsWith("/packages");
  const isHajj = pathname.startsWith("/hajj");
  const isContact = pathname.startsWith("/contact");
  const isVisaApplication =
    pathname.startsWith("/visa-application") ||
    pathname.startsWith("/visa-assistance");
  const isCmsPage =
    pathname === "/faq" ||
    pathname === "/privacy-policy" ||
    pathname === "/terms-and-conditions";
  const isNewsList = pathname === "/news";
  const isNewsDetail = pathname.startsWith("/news/");
  const overlayHeader =
    isHome ||
    isCorporateTour ||
    isHajjUmrahDetails ||
    isAbout ||
    isMedical ||
    isOfferDetails ||
    isContact ||
    isVisaApplication ||
    isCmsPage ||
    isNewsDetail;
  const alignWideGrid = overlayHeader;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <header
      className={cn(
        "z-50",
        overlayHeader
          ? "fixed top-0 right-0 left-0"
          : cn("sticky top-0", isNewsList && "bg-white"),
      )}
    >
      <Container
        className={cn(
          "relative z-20 pt-3 tablet:pt-4 desktop:pt-5",
          alignWideGrid && "desktop-xl:!px-0",
        )}
      >
        <div
          className={cn(
            "flex w-full items-center justify-between gap-3 rounded-full p-4",
            "bg-white/80 backdrop-blur-3xl",
            "shadow-[3px_4px_16px_0_rgb(0_0_0/6%)]",
            "desktop:px-5",
            "max-[767px]:gap-1.5 max-[767px]:p-1.5 max-[767px]:pl-2.5 max-[767px]:border max-[767px]:border-black/15 max-[767px]:bg-[#e4e7e6]/95",
          )}
        >
          <div className="flex min-w-0 items-center gap-3 desktop:gap-[44px] desktop:max-[1365px]:gap-4 min-[1365px]:max-[1432px]:!gap-4">
            <Logo compact={false} className="hidden shrink-0 wide:flex" />
            <Logo
              compact
              className="hidden shrink-0 min-[480px]:flex wide:hidden"
              frameClassName="max-[767px]:w-[140px]"
            />
            <Logo
              compact
              className="shrink-0 min-[480px]:hidden"
              frameClassName="w-[140px] max-[390px]:w-[100px]"
            />

            <nav
              className="hidden min-w-0 items-center gap-3 desktop:flex desktop:max-[1365px]:gap-1.5 min-[1365px]:max-[1432px]:!gap-2 2xl:gap-6"
              aria-label="Primary"
            >
              {navLinks.map((link) => {
                if ("children" in link && link.children) {
                  return (
                    <ServiceNavDropdown
                      key={link.label}
                      label={link.label}
                      href={link.href}
                      items={link.children}
                      pathname={pathname}
                    />
                  );
                }

                if (link.label === "Build My Trip") {
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={openQuoteModal}
                      className="group relative py-1 text-[16px] desktop:max-[1365px]:text-[14px] font-medium whitespace-nowrap text-black transition-colors hover:text-primary"
                    >
                      {link.label}
                      <NavUnderline active={false} />
                    </button>
                  );
                }

                const active = isLinkActive(pathname, link.href);

                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      "group relative py-1 text-[16px] desktop:max-[1365px]:text-[14px] font-medium whitespace-nowrap text-black transition-colors hover:text-primary",
                      active && "text-primary",
                    )}
                  >
                    {link.label}
                    <NavUnderline active={active} />
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="ml-auto hidden shrink-0 items-center gap-2 desktop:flex desktop:max-[1365px]:gap-1.5 wide:gap-3">
            <a
              href={`tel:${supportPhone}`}
              className="inline-flex items-center gap-2 rounded-[10px] border border-teal-600 px-2 py-1.5 text-teal-700 hover:text-teal-400 hover:border-teal-400 transition duration-300 desktop:max-[1365px]:px-2"
              aria-label={`Call ${supportPhone}`}
            >
              <HeadsetIcon className="size-6 shrink-0" />
              <span className="leading-none desktop:max-[1365px]:hidden">
                <span className="block text-[0.58rem] font-medium">
                  {settings.supportTitle}
                </span>
                <span className="mt-0.5 block text-[1.15rem] font-bold tracking-tight">
                  {supportPhone}
                </span>
              </span>
            </a>

            <form
              onSubmit={handleSearch}
              className="relative w-[240px] shrink-0 self-center xl:w-[180px] desktop:max-[1365px]:w-[128px] min-[1365px]:max-[1432px]:max-w-[156px] wide:w-[200px] 2xl:w-[240px]"
            >
              <label className="relative block w-full">
                <span className="sr-only">Search</span>

                <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-500" />

                <input
                  type="search"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-[49px] w-full rounded-full border-0 bg-[#EEEEEE]/80 py-3 pr-4 pl-[42px] text-sm text-neutral-800 outline-none placeholder:text-gray-500 focus:bg-white"
                />
              </label>
            </form>

            <Button
              onClick={openQuoteModal}
              className="h-11 gap-3 rounded-full !bg-black text-sm !text-white hover:!bg-[#0A0C0C] [&>span]:size-8 [&>span]:!bg-white [&>span]:!text-black"
            >
              Get a Quote
            </Button>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 desktop:hidden">
            <div className="flex min-w-0 items-center gap-1 tablet:hidden">
                <a
                  href={`tel:${supportPhone}`}
                className="inline-flex shrink-0 items-center gap-0.5 rounded-[9px] border border-teal-600 px-1 py-1 text-teal-700"
                  aria-label={`Call ${supportPhone}`}
                >
                <HeadsetIcon className="size-3.5 shrink-0" />
                  <span className="leading-none">
                  <span className="block text-[7px] font-medium max-[359px]:hidden">
                      {settings.supportTitle}
                    </span>
                  <span className="block text-[10px] font-bold tracking-tight min-[390px]:text-[11px]">
                      {supportPhone}
                    </span>
                  </span>
                </a>
                <Button
                  onClick={openQuoteModal}
                  className="!h-7 !gap-0.5 !rounded-full !bg-black !px-1.5 !py-0 !pl-2 !text-[9px] !text-white hover:!bg-[#0A0C0C] [&>span]:!size-4 [&>span]:!bg-white [&>span]:!text-black"
                >
                  Get a Quote
                </Button>
            </div>
            <button
              type="button"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-800"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <CloseIcon className="size-[18px]" />
              ) : (
                <MenuIcon className="size-[18px]" />
              )}
              <span className="sr-only">Toggle menu</span>
            </button>
          </div>
        </div>
      </Container>

      <div
        className={cn(
          "fixed inset-0 z-10 desktop:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
        {...(!open ? { inert: true } : {})}
      >
        <button
          type="button"
          className={cn(
            "absolute inset-0 bg-black/40 transition-opacity duration-1000 ease-out motion-reduce:transition-none",
            open ? "opacity-100" : "opacity-0",
          )}
          aria-label="Close menu"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
        />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          className={cn(
            "absolute inset-x-0 bottom-0 max-h-[min(88vh,720px)] overflow-y-auto rounded-t-[28px] border border-gray-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-16px_40px_rgb(10_12_12/16%)]",
            "transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            open ? "translate-y-0" : "translate-y-full",
          )}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {navLinks.map((link) => {
              if ("children" in link && link.children) {
                return (
                  <div key={link.label}>
                    <p className="px-3 py-2 text-sm font-semibold text-neutral-800">
                      {link.label}
                    </p>
                    {link.children.map((child) => (
                      <Link
                        key={child.label}
                        href={child.href}
                        className="block rounded-lg px-5 py-2 text-sm text-neutral-700 hover:bg-teal-50 hover:text-primary"
                        onClick={() => setOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                );
              }

              if (link.label === "Build My Trip") {
                return (
                  <button
                    key={link.label}
                    type="button"
                    onClick={openQuoteModal}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-neutral-800 hover:bg-teal-50"
                  >
                    {link.label}
                  </button>
                );
              }

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-800 hover:bg-teal-50"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <a
            href={`tel:${supportPhone}`}
            className="mt-4 flex items-center gap-2 rounded-[10px] border border-teal-600 px-3 py-2 text-teal-700 hover:text-teal-400 hover:border-teal-400 transition duration-300"
          >
            <HeadsetIcon className="size-6" />
            <span className="leading-none">
              <span className="block text-[0.62rem] font-medium">
                {settings.supportTitle}
              </span>
              <span className="mt-0.5 block text-lg font-bold">
                {supportPhone}
              </span>
            </span>
          </a>

          <form onSubmit={handleSearch} className="relative mt-3 block">
            <label className="relative block">
              <span className="sr-only">Search</span>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-500" />
              <input
                type="search"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 pr-4 pl-10 text-sm outline-none placeholder:text-gray-500 focus:border-primary focus:bg-white"
              />
            </label>
          </form>

          <Button
            onClick={openQuoteModal}
            className="mt-3 h-12 w-full justify-center rounded-full !bg-black text-sm !text-white hover:!bg-[#0A0C0C] [&>span]:size-8 [&>span]:!bg-white [&>span]:!text-black"
          >
            Get a Quote
          </Button>
        </div>
      </div>

      {/* Contact Form Modal */}
      <ContactFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </header>
  );
}
