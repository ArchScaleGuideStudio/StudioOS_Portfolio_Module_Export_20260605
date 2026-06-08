import fs from 'node:fs';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const ENV_PATH = '.env.local';
const PORTFOLIO_BUCKET = 'portfolio-assets';
const DEFAULT_STUDIO_ID = 'khanna-case-20260508';

function readEnv(path = ENV_PATH) {
  if (!fs.existsSync(path)) return {};
  return Object.fromEntries(
    fs.readFileSync(path, 'utf8')
      .split(/\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const index = line.indexOf('=');
        return index === -1 ? [line, ''] : [line.slice(0, index), line.slice(index + 1)];
      })
  );
}

function safeStorageSegment(value, fallback = 'file') {
  return String(value || fallback)
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || fallback;
}

function dataUrlToUpload(dataUrl, fallbackName = 'portfolio-image') {
  const match = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const mimeType = match[1];
  const extByMime = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
  };
  const extension = extByMime[mimeType] || mimeType.split('/')[1] || 'img';
  const buffer = Buffer.from(match[2], 'base64');
  const hash = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 12);
  return {
    buffer,
    mimeType,
    extension,
    hash,
    fileName: `${safeStorageSegment(fallbackName, 'portfolio-image')}-${hash}.${extension}`,
  };
}

function isEmbeddedImage(value) {
  return /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(String(value || ''));
}

function collectEmbeddedPortfolioImages(payload) {
  const masters = payload?.masters || {};
  const items = Array.isArray(masters.MasterPortfolioItems) ? masters.MasterPortfolioItems : [];
  const assets = Array.isArray(masters.MasterPortfolioAssets) ? masters.MasterPortfolioAssets : [];
  const migrations = [];

  for (const item of items) {
    const itemId = String(item.id || item.portfolioItemId || item.portfolio_item_id || 'portfolio-item');
    const coverUrl = item.coverImageUrl || item.cover_image_url || '';
    if (isEmbeddedImage(coverUrl)) {
      migrations.push({
        kind: 'cover',
        portfolioItemId: itemId,
        label: item.title || item.projectName || item.project_name || itemId,
        fileName: item.coverImageFileName || `${itemId}-cover`,
        dataUrl: coverUrl,
        item,
      });
    }
  }

  for (const asset of assets) {
    const assetUrl = asset.file_url || asset.fileUrl || asset.thumbnail_url || asset.thumbnailUrl || '';
    if (!isEmbeddedImage(assetUrl)) continue;
    const portfolioItemId = String(asset.portfolioItemId || asset.portfolio_item_id || 'portfolio-item');
    migrations.push({
      kind: 'asset',
      portfolioItemId,
      assetId: String(asset.id || `${portfolioItemId}-asset`),
      label: asset.file_name || asset.fileName || asset.id || portfolioItemId,
      fileName: asset.file_name || asset.fileName || `${portfolioItemId}-gallery`,
      dataUrl: assetUrl,
      asset,
    });
  }

  return migrations;
}

async function uploadEmbeddedImage(supabase, migration, index) {
  const upload = dataUrlToUpload(migration.dataUrl, migration.fileName);
  if (!upload) throw new Error(`Could not parse embedded image for ${migration.kind}:${migration.label}`);

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const folder = migration.kind === 'cover' ? 'covers' : 'images';
  const path = [
    safeStorageSegment(DEFAULT_STUDIO_ID, 'studio'),
    safeStorageSegment(migration.portfolioItemId, 'portfolio-item'),
    folder,
    `${String(index + 1).padStart(3, '0')}-${stamp}-${upload.fileName}`,
  ].join('/');

  const { error } = await supabase.storage.from(PORTFOLIO_BUCKET).upload(path, upload.buffer, {
    cacheControl: '3600',
    contentType: upload.mimeType,
    upsert: false,
  });
  if (error) throw new Error(error.message || 'Supabase storage upload failed');

  const { data } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(path);
  return {
    publicUrl: data?.publicUrl || '',
    storageBucket: PORTFOLIO_BUCKET,
    storagePath: path,
    size: upload.buffer.length,
    mimeType: upload.mimeType,
  };
}

function applyUploadedUrl(migration, stored) {
  const now = new Date().toISOString();
  if (migration.kind === 'cover') {
    migration.item.coverImageUrl = stored.publicUrl;
    migration.item.cover_image_url = stored.publicUrl;
    migration.item.coverImageStorageBucket = stored.storageBucket;
    migration.item.coverImageStoragePath = stored.storagePath;
    migration.item.updatedDate = now;
    migration.item.updated_at = now;
    return;
  }

  migration.asset.file_url = stored.publicUrl;
  migration.asset.fileUrl = stored.publicUrl;
  migration.asset.thumbnail_url = stored.publicUrl;
  migration.asset.thumbnailUrl = stored.publicUrl;
  migration.asset.storage_bucket = stored.storageBucket;
  migration.asset.storageBucket = stored.storageBucket;
  migration.asset.storage_path = stored.storagePath;
  migration.asset.storagePath = stored.storagePath;
  migration.asset.storage_mode = 'supabase-storage';
  migration.asset.storageMode = 'supabase-storage';
  migration.asset.file_size = stored.size;
  migration.asset.fileSize = stored.size;
  migration.asset.mime_type = stored.mimeType;
  migration.asset.mimeType = stored.mimeType;
  migration.asset.updated_at = now;
}

async function main() {
  const apply = process.argv.includes('--apply');
  const env = readEnv();
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;
  const tableName = env.VITE_SUPABASE_TABLE || 'studio_workspace';
  const rowId = env.VITE_SUPABASE_ROW_ID || DEFAULT_STUDIO_ID;

  if (!url || !key) {
    throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local');
  }

  const supabase = createClient(url, key);
  const { data, error } = await supabase
    .from(tableName)
    .select('payload')
    .eq('id', rowId)
    .maybeSingle();

  if (error) throw error;
  if (!data?.payload) throw new Error(`No payload found in ${tableName} for id ${rowId}`);

  const payload = typeof data.payload === 'string' ? JSON.parse(data.payload) : data.payload;
  const migrations = collectEmbeddedPortfolioImages(payload);

  console.log(JSON.stringify({
    mode: apply ? 'apply' : 'dry-run',
    tableName,
    rowId,
    bucket: PORTFOLIO_BUCKET,
    embeddedImagesFound: migrations.length,
    items: migrations.map((item) => ({
      kind: item.kind,
      portfolioItemId: item.portfolioItemId,
      assetId: item.assetId || null,
      label: item.label,
    })),
  }, null, 2));

  if (!apply || migrations.length === 0) return;

  for (let index = 0; index < migrations.length; index += 1) {
    const migration = migrations[index];
    const stored = await uploadEmbeddedImage(supabase, migration, index);
    applyUploadedUrl(migration, stored);
    console.log(`uploaded ${index + 1}/${migrations.length}: ${migration.kind} ${migration.label}`);
  }

  const { error: updateError } = await supabase
    .from(tableName)
    .upsert({ id: rowId, payload, updated_at: new Date().toISOString() }, { onConflict: 'id' });

  if (updateError) throw updateError;
  console.log(JSON.stringify({
    ok: true,
    migrated: migrations.length,
    message: 'Embedded portfolio images uploaded to Supabase Storage and workspace payload updated.',
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
