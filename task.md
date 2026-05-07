# Completed Tasks

## T11 ✓ — WhatsApp message richer
- cart.tsx: structured message with emojis, product links, separators, subtotal/delivery/total breakdown
- product-detail.tsx: includes quantity, size, color, total, direct product link

## T12 ✓ — Hero slides editable in admin
- `hero_slides` stored in DB settings as JSON string
- Full CRUD editor in admin-customization.tsx (add/edit/delete slides)
- HeroCarousel reads from settings, fallback to DEFAULT_HERO_SLIDES
- Each slide: image, badge, title, subtitle, CTA label + link

## T14 ✓ — Skeleton loaders in storefront
- index.tsx: product grid skeletons while loading
- products.tsx: product grid skeletons while loading
- product-detail.tsx: already done in previous round

## T15 ✓ — New order notifications for admin
- useNewOrders hook: polls /api/orders/stats every 60s
- Red badge on "Encomendas" nav item in admin-layout
- Badge auto-clears when navigating to encomendas page
- Dashboard shows "X novas" badge on recent orders section

## T16 ✓ — Dynamic SEO per page
- usePageTitle hook sets document.title = "Page — Zero Graus"
- useMetaDescription hook sets meta[name=description]
- Applied in: index, products, product-detail, cart
- Product detail: title + price + description excerpt as meta
