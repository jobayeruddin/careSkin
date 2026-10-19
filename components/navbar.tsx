"use client";

import type { Role } from "@/types/supabase";

import { useRouter, usePathname } from "next/navigation";
import NextLink from "next/link";
import { useTransition } from "react";
import clsx from "clsx";
import {
  Avatar,
  AvatarFallback,
  Button,
  Drawer,
  Dropdown,
  Label,
  Spinner,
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
    "relative font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
    active ? "text-foreground" : "text-muted hover:text-foreground",
    active &&
      "after:absolute after:-bottom-2 after:left-0 after:h-px after:w-full after:bg-accent",
  );

export const Navbar = ({ user }: { user: NavbarUser | null }) => {
  const pathname = usePathname();
  const router = useRouter();
  const drawerState = useOverlayState();
  const { adminMode, setAdminMode } = useAdminMode();
  const [signingOut, startSignOut] = useTransition();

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

  const handleSignOut = () => {
    startSignOut(() => {
      void signOut();
    });
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-separator bg-background/80 backdrop-blur-xl">
      <header className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-5 lg:gap-8">
          <NextLink className="flex items-center gap-2.5" href="/dashboard">
            <span className="flex size-8 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft text-accent-strong">
              <Logo size={20} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-none">
                careSkin
              </span>
              <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                Private catalog
              </span>
            </span>
          </NextLink>
          <ul className="hidden items-center gap-6 lg:flex">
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
            <Dropdown.Trigger
              aria-label="Account menu"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-separator bg-surface px-1.5 pr-2.5 text-left transition-colors hover:border-accent-strong hover:bg-surface-secondary"
            >
              <Avatar size="sm">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-32 truncate text-xs font-medium">
                  {user.fullName || user.email}
                </span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {user.role}
                </span>
              </span>
              <svg
                aria-hidden
                className="size-3.5 text-muted"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="m6 9 6 6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </Dropdown.Trigger>
            <Dropdown.Popover>
              <div className="border-b border-separator px-3 py-3">
                <Switch isSelected={adminMode} onChange={setAdminMode}>
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <span className="flex flex-col">
                      <span className="text-xs font-medium">Admin Mode</span>
                      <span className="text-[10px] text-muted">
                        Costs, profit and margins
                      </span>
                    </span>
                  </Switch.Content>
                </Switch>
              </div>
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
                  id="categories"
                  textValue="Categories"
                  onPress={() => router.push("/settings/categories")}
                >
                  <Label>Categories</Label>
                </Dropdown.Item>
                <Dropdown.Item
                  id="logout"
                  textValue="Log out"
                  onPress={handleSignOut}
                >
                  <Label>{signingOut ? "Signing out…" : "Log out"}</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>

          <Drawer state={drawerState}>
            <Drawer.Trigger
              aria-label="Open menu"
              className="inline-flex size-10 items-center justify-center rounded-lg border border-separator bg-surface text-foreground transition-colors hover:border-accent-strong hover:bg-surface-secondary sm:hidden"
            >
              <svg
                aria-hidden
                className="h-5 w-5"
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
                    <p className="eyebrow">Navigation</p>
                    <Drawer.Heading className="mt-1 text-xl font-medium">
                      careSkin
                    </Drawer.Heading>
                  </Drawer.Header>
                  <Drawer.Body>
                    <ul className="flex flex-col gap-1">
                      {menuItems.map((item) => (
                        <li key={item.href}>
                          <Button
                            className="w-full justify-start rounded-lg"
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
                      isDisabled={signingOut}
                      variant="secondary"
                      onPress={handleSignOut}
                    >
                      {signingOut ? <Spinner size="sm" /> : "Log out"}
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
