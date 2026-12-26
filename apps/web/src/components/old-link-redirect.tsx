"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Addresses on the old website looked like dtenergy.lk/#/product. */
const newAddresses: Record<string, string> = {
  "#/product": "/products",
  "#/service": "/services",
  "#/career": "/careers",
  "#/contact": "/contact",
  "#/partners": "/partners",
};

/** Sends visitors who follow an old link or bookmark to the new page. */
export function OldLinkRedirect() {
  const router = useRouter();

  useEffect(() => {
    const newAddress = newAddresses[window.location.hash];
    if (newAddress) router.replace(newAddress);
  }, [router]);

  return null;
}
