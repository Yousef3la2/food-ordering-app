"use client";

import Link from "@/components/link";
import { buttonVariants } from "@/components/ui/button";
import { Pages, Routes } from "@/constants/enums";
import { Translations } from "@/types/translations";
import { useParams, usePathname } from "next/navigation";

function AdminTabs({ tabs }: { tabs: Translations["admin"]["tabs"] }) {
  const { locale } = useParams();
  const pathname = usePathname();
  const root = `/${locale}/${Routes.ADMIN}`;
  const links = [
    { href: root, title: tabs.profile },
    { href: `${root}/${Pages.ORDERS}`, title: tabs.orders },
  ];
  return (
    <nav className="container flex justify-center gap-4 pt-6">
      {links.map(({ href, title }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={buttonVariants({
            variant: pathname === href ? "default" : "outline",
          })}
        >
          {title}
        </Link>
      ))}
    </nav>
  );
}

export default AdminTabs;
