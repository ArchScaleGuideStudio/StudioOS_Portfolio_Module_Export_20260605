function generatePortfolioToken() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = 'PF-';
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function buildPublicPortfolioUrl(token) {
  if (typeof window === 'undefined') return `#/public/portfolio/${token}`;
  const base = window.location.href.split('#')[0];
  return `${base}#/public/portfolio/${token}`;
}

const PORTFOLIO_SECTIONS = [
  'Project Portfolio',
  'Brand Decks',
  'Case Studies',
  'Project Videos',
  'Photoshoot Gallery',
  'Brochures / PDFs',
  'PPT Presentations',
  'Social Proof / Testimonials',
];

const PORTFOLIO_ASSET_TYPES = ['PDF', 'PPT', 'Video', 'Image', 'Brochure', 'Case Study', 'External Link'];
const PORTFOLIO_STORAGE_BUCKET = 'portfolio-assets';

function safeStorageSegment(value, fallback = 'file') {
  return String(value || fallback)
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || fallback;
}

async function uploadPortfolioStorageFile(file, { studioId = 'khanna-case-20260508', portfolioItemId, folder = 'images', order = 0 } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add .env.local values and restart the app.');
  }
  if (!file) throw new Error('No file selected.');

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const unique = Math.random().toString(36).slice(2, 8);
  const name = safeStorageSegment(file.name || 'portfolio-asset');
  const path = [
    safeStorageSegment(studioId, 'studio'),
    safeStorageSegment(portfolioItemId, 'portfolio-item'),
    safeStorageSegment(folder, 'images'),
    `${String(order).padStart(3, '0')}-${stamp}-${unique}-${name}`,
  ].join('/');

  const { error } = await supabase.storage.from(PORTFOLIO_STORAGE_BUCKET).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  });
  if (error) throw new Error(error.message || 'Could not upload portfolio file.');

  const { data } = supabase.storage.from(PORTFOLIO_STORAGE_BUCKET).getPublicUrl(path);
  return {
    publicUrl: data?.publicUrl || '',
    storageBucket: PORTFOLIO_STORAGE_BUCKET,
    storagePath: path,
  };
}

function normalizePortfolioTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags || '').split(',').map((t) => t.trim()).filter(Boolean);
}

function getPortfolioAssets(masters, itemId) {
  return (masters.MasterPortfolioAssets || [])
    .filter((asset) => String(asset.portfolioItemId || asset.portfolio_item_id) === String(itemId))
    .sort((a, b) => Number(a.display_order || a.displayOrder || 0) - Number(b.display_order || b.displayOrder || 0));
}

function getPortfolioCover(item, assets = []) {
  const primary = assets.find((asset) => asset.is_primary || asset.isPrimary) || assets.find((asset) => String(asset.asset_type || asset.assetType).toLowerCase() === 'image') || assets[0];
  return item.coverImageUrl || item.cover_image_url || primary?.thumbnail_url || primary?.thumbnailUrl || primary?.file_url || primary?.fileUrl || '';
}

function getPortfolioStorageMode(url, storagePath = '') {
  if (storagePath) return 'supabase-storage';
  if (!url) return 'pending-supabase-upload';
  if (String(url).startsWith('data:')) return 'embedded-fallback';
  if (String(url).includes('supabase.co/storage/v1/object/public/')) return 'supabase-storage';
  return 'external-url';
}

function getPortfolioFileTypes(assets = []) {
  return Array.from(new Set(assets.map((asset) => asset.asset_type || asset.assetType).filter(Boolean)));
}

function getPortfolioPublicLink(masters, itemId) {
  return (masters.MasterPortfolioShareLinks || []).find((link) => String(link.portfolio_item_id || link.portfolioItemId) === String(itemId) && link.is_active !== false);
}

function deletePortfolioItemFromMasters(masters, itemId) {
  const id = String(itemId);
  const shareLinkIds = new Set((masters.MasterPortfolioShareLinks || [])
    .filter((link) => String(link.portfolioItemId || link.portfolio_item_id) === id)
    .map((link) => String(link.id)));
  return {
    ...masters,
    MasterPortfolioItems: (masters.MasterPortfolioItems || []).filter((item) => String(item.id) !== id),
    MasterPortfolioAssets: (masters.MasterPortfolioAssets || []).filter((asset) => String(asset.portfolioItemId || asset.portfolio_item_id) !== id),
    MasterPortfolioItemTags: (masters.MasterPortfolioItemTags || []).filter((row) => String(row.portfolioItemId || row.portfolio_item_id) !== id),
    MasterPortfolioShareLinks: (masters.MasterPortfolioShareLinks || []).filter((link) => String(link.portfolioItemId || link.portfolio_item_id) !== id),
    MasterPortfolioViewEvents: (masters.MasterPortfolioViewEvents || []).filter((event) =>
      String(event.portfolioItemId || event.portfolio_item_id) !== id && !shareLinkIds.has(String(event.shareLinkId || event.share_link_id))
    ),
  };
}

function createPortfolioShareLink(masters, setMasters, item, currentProfile, allowDownload = true) {
  const existing = getPortfolioPublicLink(masters, item.id);
  if (existing) return existing;
