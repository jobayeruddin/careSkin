export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "careSkin",
  description: "Private skincare product catalog for internal business use.",
  navItems: [
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: "Products",
      href: "/products",
    },
    {
      label: "Image Studio",
      href: "/image-studio",
    },
  ],
  navMenuItems: [
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: "Products",
      href: "/products",
    },
    {
      label: "New Product",
      href: "/products/new",
    },
    {
      label: "Image Studio",
      href: "/image-studio",
    },
    {
      label: "Categories",
      href: "/settings/categories",
    },
    {
      label: "Users",
      href: "/settings/users",
      supervisorOnly: true,
    },
  ],
};
