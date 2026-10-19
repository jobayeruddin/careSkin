"use client";

import type { Role } from "@/types/supabase";

import { useRouter, usePathname } from "next/navigation";
import NextLink from "next/link";
import clsx from "clsx";
import {
  Avatar,
  AvatarFallback,
  Button,
  Drawer,
  Dropdown,
  Label,
  Switch,
  useOverlayState,
} from "@heroui/react";

import { siteConfig } from "@/config/site";
import { useAdminMode } from "@/components/admin-mode";
import { ThemeSwitch } from "@/components/theme-switch";
import { Logo } from "@/components/icons";
import { signOut } from "@/lib/actions/auth";

export interface NavbarUser {
  email: string;
  fullName: string | null;
  role: Role;
}

const linkClass = (active: boolean) =>
  clsx(
    "text-foreground hover:text-accent transition-colors",
    active && "text-accent font-medium",
  );

export const Navbar = ({ user }: { user: NavbarUser | null }) => {
  const pathname = usePathname();
  const router = useRouter();
  const drawerState = useOverlayState();
  const { adminMode, setAdminMode } = useAdminMode();

  if (!user || pathname === "/login") {
    return null;
  }

  const initials = (user.fullName || user.email).slice(0, 2).toUpperCase();
  const menuItems = siteConfig.navMenuItems.filter(
    (item) => !("supervisorOnly" in item) || user.role === "supervisor",
  );

  const navigate = (href: string) => {
    drawerState.setOpen(false);
    router.push(href);
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-separator bg-background/70 backdrop-blur-lg">
      <header className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-6">
          <NextLink className="flex items-center gap-2" href="/dashboard">
            <Logo />
            <p className="font-bold">careSkin</p>
          </NextLink>
          <ul className="hidden lg:flex gap-4">
            {siteConfig.navItems.map((item) => (
              <li key={item.href}>
                <NextLink
                  className={linkClass(pathname.startsWith(item.href))}
                  href={item.href}
                >
                  {item.label}
                </NextLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitch />
          <Dropdown>
            <Dropdown.Trigger>
              <Button aria-label="Account menu" variant="secondary">
                <Avatar>
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </Dropdown.Trigger>
            <Dropdown.Popover>
              <Dropdown.Menu aria-label="Account">
                <Dropdown.Item isDisabled id="email" textValue={user.email}>
                  <Label>{user.email}</Label>
                </Dropdown.Item>
                {user.role === "supervisor" ? (
                  <Dropdown.Item
                    id="users"
                    textValue="Users"
                    onPress={() => router.push("/settings/users")}
                  >
                    <Label>Users</Label>
                  </Dropdown.Item>
                ) : null}
                <Dropdown.Item
                  id="logout"
                  textValue="Log out"
                  onPress={() => void signOut()}
                >
                  <Label>Log out</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>

          <Drawer state={drawerState}>
            <Drawer.Trigger aria-label="Open menu" className="p-2 sm:hidden">
              <svg
                aria-hidden
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 6h16M4 12h16M4 18h16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </Drawer.Trigger>
            <Drawer.Backdrop>
              <Drawer.Content placement="right">
                <Drawer.Dialog>
                  <Drawer.Handle />
                  <Drawer.CloseTrigger />
                  <Drawer.Header>
                    <Drawer.Heading>Menu</Drawer.Heading>
                  </Drawer.Header>
                  <Drawer.Body>
                    <ul className="flex flex-col gap-1">
                      {menuItems.map((item) => (
                        <li key={item.href}>
                          <Button
                            className="w-full justify-start"
                            variant="ghost"
                            onPress={() => navigate(item.href)}
                          >
                            {item.label}
                          </Button>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 border-t border-separator pt-4">
                      <Switch isSelected={adminMode} onChange={setAdminMode}>
                        <Switch.Content>
                          <Switch.Control>
                            <Switch.Thumb />
                          </Switch.Control>
                          Admin Mode
                        </Switch.Content>
                      </Switch>
                      <p className="mt-1 text-xs text-muted">
                        Shows internal costs, price limits and margins.
                      </p>
                    </div>
                  </Drawer.Body>
                  <Drawer.Footer>
                    <Button
                      className="w-full"
                      variant="secondary"
                      onPress={() => void signOut()}
                    >
                      Log out
                    </Button>
                  </Drawer.Footer>
                </Drawer.Dialog>
              </Drawer.Content>
            </Drawer.Backdrop>
          </Drawer>
        </div>
      </header>
    </nav>
  );
};
