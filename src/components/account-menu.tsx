"use client";

import { Menu } from "@base-ui/react/menu";
import { UserRound } from "lucide-react";
import Link from "next/link";
import { startTransition } from "react";

import { buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/auth-actions";

const item =
  "flex min-h-12 cursor-pointer items-center rounded-md px-3.5 font-medium outline-none select-none data-highlighted:bg-muted";

export function AccountMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Tu cuenta"
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <UserRound aria-hidden className="size-5.5" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={4} className="z-50 outline-none">
          <Menu.Popup className="w-56 origin-(--transform-origin) rounded-lg bg-popover p-1.5 shadow-xl outline-none transition-[scale,opacity] duration-100 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Menu.LinkItem
              closeOnClick
              render={<Link href="/vender/perfil" />}
              className={item}
            >
              Perfil de vendedor
            </Menu.LinkItem>
            <Menu.Item
              onClick={() => startTransition(() => signOut())}
              className={item}
            >
              Salir
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
