import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const ENV_PATH = '.env.local';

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

function normalizePortfolioTags(tags) {
  if (Array.isArray(tags)) return tags.map((tag) => String(tag || '').trim()).filter(Boolean);
  return String(tags || '').split(',').map((tag) => tag.trim()).filter(Boolean);
}

function portfolioProofIdFromProject(projectId) {
  return `pf-project-${safeStorageSegment(projectId, 'project')}`;
}

function inferProjectPipelineType(project = {}) {
  const service = String(project.serviceType || project.service || project.scopeType || '').toLowerCase();
  if (service.includes('architecture')) return 'AD';
  if (service.includes('interior') || service.includes('procurement') || service.includes('build')) return 'ID';
  return project.pipeline || project.designPipeline || 'ID';
}

function portfolioItemFromProject(project = {}) {
  const id = portfolioProofIdFromProject(project.id || project.name);
  const category = project.category || project.projectCategory || '';
  const propertyType = project.propertyType || project.property_type || '';
  const serviceType = project.serviceType || project.service || project.scopeType || '';
  const city = project.city || project.locationCity || project.siteCity || '';
  const tags = normalizePortfolioTags([
    category,
    propertyType,
    serviceType,
    inferProjectPipelineType(project),
    project.currentStage,
    project.status,
  ].filter(Boolean).join(', '));
  return {
    id,
    title: project.portfolioTitle || project.name || project.projectName || 'Project reference',
    projectName: project.name || project.projectName || '',
    clientName: project.clientName || project.client || project.primaryClientName || '',
    projectCategory: category,
    propertyType,
    serviceType,
    city,
    state_ut: project.state_ut || project.state || '',
    tier_category: project.tier_category || project.cityTier || '',
    projectSize: project.projectSize || project.size || '',
    yearCompleted: project.yearCompleted || project.completedOn?.slice?.(0, 4) || project.endDate?.slice?.(0, 4) || String(new Date().getFullYear()),
    shortWriteup: project.shortWriteup || project.description || project.clientNotes || `${project.name || 'This project'} is available as a studio reference from the project database.`,
    challenge: project.challenge || '',
    solution: project.solution || '',
    outcome: project.outcome || '',
    tags,
    coverImageUrl: project.coverImageUrl || project.coverImage || project.imageUrl || project.heroImage || project.thumbnailUrl || '',
    visibilityStatus: 'Private',
    createdBy: 'Studio',
    createdDate: project.createdOn || project.created_at || new Date().toISOString(),
    updatedDate: new Date().toISOString(),
    shareCount: 0,
    sourceType: 'project',
    sourceProjectId: project.id,
    _sourceType: 'portfolio',
  };
}

function getExistingProjectPortfolioKeys(items = []) {
  const keys = new Set();
  for (const item of items) {
    if (item.id) keys.add(String(item.id));
    if (item.sourceProjectId) keys.add(String(item.sourceProjectId));
    if (item.projectId) keys.add(String(item.projectId));
  }
  return keys;
}

function buildCoverAsset(item) {
  if (!item.coverImageUrl) return null;
  return {
    id: `pa-${item.id}-cover`,
    portfolioItemId: item.id,
    portfolio_item_id: item.id,
    asset_type: 'Image',
    file_name: `${item.title || 'Project'} cover`,
    file_url: item.coverImageUrl,
    external_url: '',
    thumbnail_url: item.coverImageUrl,
    display_order: 1,
    is_primary: true,
    storage_mode: item.coverImageUrl.startsWith('data:') ? 'embedded-upload' : 'project-url',
    created_at: new Date().toISOString(),
  };
}

async function main() {
  const apply = process.argv.includes('--apply');
  const env = readEnv();
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;
  const tableName = env.VITE_SUPABASE_TABLE || 'studio_workspace';
  const rowId = env.VITE_SUPABASE_ROW_ID || 'khanna-case-20260508';
  if (!url || !key) throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local');

  const supabase = createClient(url, key);
  const { data, error } = await supabase.from(tableName).select('payload').eq('id', rowId).maybeSingle();
  if (error) throw error;
  if (!data?.payload) throw new Error(`No payload found in ${tableName} for id ${rowId}`);

  const payload = typeof data.payload === 'string' ? JSON.parse(data.payload) : data.payload;
  const masters = payload.masters || {};
  const existingItems = Array.isArray(masters.MasterPortfolioItems) ? masters.MasterPortfolioItems : [];
  const existingKeys = getExistingProjectPortfolioKeys(existingItems);
  const projects = Array.isArray(payload.projects) ? payload.projects : [];

  const candidates = projects
    .filter((project) => project?.id)
    .map((project) => ({ project, item: portfolioItemFromProject(project) }))
    .filter(({ project, item }) => !existingKeys.has(String(project.id)) && !existingKeys.has(String(item.id)));

  console.log(JSON.stringify({
    mode: apply ? 'apply' : 'dry-run',
    tableName,
    rowId,
    existingPortfolioItems: existingItems.length,
    projectRecords: projects.length,
    projectDbReferencesToPromote: candidates.length,
    items: candidates.map(({ item }) => ({
      id: item.id,
      title: item.title,
      projectCategory: item.projectCategory,
      propertyType: item.propertyType,
      city: item.city,
      hasCover: Boolean(item.coverImageUrl),
    })),
  }, null, 2));

  if (!apply || candidates.length === 0) return;

  const nextItems = candidates.map(({ item }) => item);
  const coverAssets = nextItems.map(buildCoverAsset).filter(Boolean);
  payload.masters = {
    ...masters,
    MasterPortfolioItems: [...nextItems, ...existingItems],
    MasterPortfolioAssets: [...coverAssets, ...(masters.MasterPortfolioAssets || [])],
  };

  const { error: updateError } = await supabase
    .from(tableName)
    .upsert({ id: rowId, payload, updated_at: new Date().toISOString() }, { onConflict: 'id' });
  if (updateError) throw updateError;

  console.log(JSON.stringify({
    ok: true,
    promoted: nextItems.length,
    coverAssetsAdded: coverAssets.length,
    message: 'Project DB references promoted into real portfolio items.',
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
