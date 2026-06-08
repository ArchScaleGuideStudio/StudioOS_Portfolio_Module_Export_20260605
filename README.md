# StudioOS Portfolio Module Export

Export date: 2026-06-05

This package contains the Portfolio / Brand Assets section from StudioOS so it can be replicated in another Codex app.

## What Is Included

- `src/App.full-reference.jsx`  
  Full source reference from the current StudioOS app. Use this when a copied snippet needs surrounding helpers or component context.

- `src/portfolio-helpers-snippet.jsx`  
  Portfolio helpers: token generation, public link builder, Supabase Storage upload, cover selection, asset filtering, delete cleanup, and share link helpers.

- `src/portfolio-ui-snippet.jsx`  
  Main UI components: Portfolio library screen, filters, cards, add/edit modal, detail modal, fullscreen gallery, public portfolio view, and portfolio proof picker for Leads/Sales.

- `data/portfolio-live-data-snapshot-20260605.json`  
  Live exported portfolio data from the workspace payload. It includes `MasterPortfolioItems`, `MasterPortfolioAssets`, `MasterPortfolioTags`, `MasterPortfolioShareLinks`, and `MasterPortfolioViewEvents`.

- `data/portfolio-seed-snippet.js`  
  Original seed/demo portfolio rows embedded in the app source.

- `sql/supabase_portfolio_brand_assets_schema.sql`  
  Supabase schema for portfolio items, assets, share links, view events, and storage bucket policies.

- `sql/supabase_files_foundation_schema.sql`  
  Shared file foundation used by the wider app.

- `scripts/migrate-portfolio-embedded-images.mjs`  
  One-time migration script to move embedded portfolio images into Supabase Storage.

- `scripts/promote-projects-to-portfolio.mjs`  
  Script to promote project database records into portfolio reference items.

## Core Data Model

The current app stores portfolio data inside the workspace payload under:

- `masters.MasterPortfolioItems`
- `masters.MasterPortfolioAssets`
- `masters.MasterPortfolioTags`
- `masters.MasterPortfolioShareLinks`
- `masters.MasterPortfolioViewEvents`

The SQL schema also supports real Supabase tables:

- `portfolio_items`
- `portfolio_assets`
- `portfolio_share_links`
- `portfolio_view_events`

Storage bucket:

- `portfolio-assets`

## How To Replicate In Another App

1. Copy the helper functions from `src/portfolio-helpers-snippet.jsx`.
2. Copy the UI components from `src/portfolio-ui-snippet.jsx`.
3. Make sure the other app has these dependencies available:
   - React
   - lucide-react
   - @supabase/supabase-js
4. Add the portfolio master arrays from `data/portfolio-live-data-snapshot-20260605.json` into the other app's data store.
5. Run `sql/supabase_portfolio_brand_assets_schema.sql` in the target Supabase project.
6. Create or confirm the `portfolio-assets` bucket and policies.
7. Set environment values using `.env.example`.

## Important Integration Notes

- Do not copy `.env.local` from StudioOS. Use `.env.example` and fill the target app's Supabase values.
- The current Portfolio UI expects `masters` and `setMasters` props/state.
- The proof picker can attach portfolio references to Leads and Sales, and can separate completed Portfolio records from active Project DB references.
- Images upload to Supabase Storage first. If upload fails, the current StudioOS app temporarily embeds image data as fallback, then `scripts/migrate-portfolio-embedded-images.mjs` can later migrate those images into Supabase.

## Useful Search Terms In The Full Source

Search inside `src/App.full-reference.jsx` for:

- `PORTFOLIO_STORAGE_BUCKET`
- `uploadPortfolioStorageFile`
- `PortfolioScreen`
- `PortfolioItemModal`
- `PortfolioDetailModal`
- `PortfolioFullscreenGallery`
- `PublicPortfolioView`
- `PortfolioPickerModal`
- `getPortfolioProofCatalog`
- `materializePortfolioProofItem`
