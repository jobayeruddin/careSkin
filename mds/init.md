# Skincare Product Catalog — V1 Implementation Brief

## 1. Project Overview

Build a private skincare product catalog for internal business use using Next.js and Supabase. The system will help the team manage product information, buying costs, selling prices, product images, and customer-ready image exports.

This is not an e-commerce application. Sales, orders, and inventory management are out of scope for V1.

## 2. Tech Stack

- Next.js with App Router and TypeScript
- Supabase PostgreSQL
- Supabase Auth for authentication
- Supabase Storage for product images
- Hero UI for interface components
- Tailwind CSS for styling

## 3. Authentication and Users

- Provide login and logout.
- The supervisor (super admin) can invite or create team accounts.
- Both supervisor and regular users can view, add, edit, and manage products.
- Both roles can use Image Studio.
- Only the supervisor manages team accounts and roles.
- Keep the role structure simple and prepare for stricter permissions in future releases.

## 4. Product Catalog

Each product should support:

- Product name, SKU, brand, category, and description
- Multiple product images
- Primary image selection and image reordering
- Buying/cost price
- Minimum selling price
- Maximum selling price
- Recommended selling price
- Optional promotional price
- Active or archived status
- Creation and last-updated timestamps

Provide a mobile-friendly catalog with product cards, search, filtering, and a product details page.

## 5. Admin Mode

Include an Admin Mode toggle in the mobile navigation drawer.

When enabled, show internal financial details, including buying cost, selling-price limits, estimated profit, and gross margin.

When disabled, hide internal financial details and customer selling prices from the regular catalog view.

Both supervisor and regular users can use this toggle in V1.

Admin Mode is a UI convenience in this release, not a complete security boundary. More granular authorization and financial-data protection will be implemented in a future release.

## 6. Image Studio

Allow users to:

1. Select one or more products from the catalog.
2. Choose a customer selling price for each selected product.
3. Default the selected price to the product's recommended selling price.
4. Override the price for the current export without changing the product's stored prices.
5. Generate an individual product image or a multi-product collage.
6. Preview the result before exporting.
7. Save the generated image for sharing through messaging apps.

Provide sensible layouts for mobile sharing, including square and portrait formats.

### Export Privacy Rules

Generated images may include:

- Product name and brand
- Product image
- Size or volume
- Explicitly selected customer selling price
- Optional store branding or promotional text

Generated images must never include:

- Buying/cost price
- Profit amount or margin
- Internal minimum or maximum selling-price limits
- Internal notes or other confidential financial fields

These rules must remain in effect regardless of Admin Mode.

## 7. Database Structure

Start with these tables:

- `profiles`: user profile and role information
- `products`: product details and structured pricing fields
- `product_images`: image paths, primary-image flag, and display order
- `categories`: optional product categories

Use stable UUIDs for records and appropriate foreign keys. Store image files in Supabase Storage and their paths in PostgreSQL.

Design the schema so future sales and inventory tables can reference products without requiring a major redesign.

## 8. Main Pages

- `/login`
- `/dashboard`
- `/products`
- `/products/new`
- `/products/[id]`
- `/image-studio`
- `/settings/users`

Use Hero UI components for navigation, product cards, forms, dialogs, drawers, toggles, and feedback states.

## 9. Out of Scope for V1

- Sales and order management
- Inventory and stock tracking
- Customer accounts
- Checkout and payments
- Public product links
- Automated financial reports
- Advanced role-based data restrictions

## 10. Implementation Order

1. Initialize Next.js, TypeScript, Tailwind CSS, and Hero UI.
2. Configure Supabase and create database migrations.
3. Implement authentication and team profiles.
4. Build the product catalog and image uploads.
5. Add structured pricing and Admin Mode.
6. Implement Image Studio and image export.
7. Test price overrides, image layouts, mobile usability, and export privacy.

Keep the code modular, avoid unnecessary abstractions, and document the schema and key implementation decisions for future development.