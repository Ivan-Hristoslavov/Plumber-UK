"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/** Sections of the old one-page site and the pages that replaced them. */
const MOVED: Record<string, string> = {
  "#contact": "/contact",
  "#booking": "/book",
  "#about": "/about",
  "#our-story": "/about",
  "#gallery": "/work",
  "#faq": "/contact#faq",
  "#service-areas": "/areas",
};

/** Sends old links such as fixmyleak.co.uk/#contact to the right page. */
export default function HashNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const target = pathname === "/" ? MOVED[window.location.hash] : undefined;
    if (target) router.replace(target);
  }, [pathname, router]);

  return null;
}
