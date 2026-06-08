    setMasters((m) => deletePortfolioItemFromMasters(m, item.id));
    if (detail?.id === item.id) setDetail(null);
    if (editing?.id === item.id) setEditing(null);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] ink-faint">Portfolio / Brand Assets</div>
          <PageTitleWithActiveTab title="Portfolio proof library" activeTab={`${mode === 'table' ? 'Table' : 'Cards'} · ${section}`} />
          <p className="text-sm ink-soft mt-2 max-w-3xl">Store project PDFs, decks, videos, photoshoots, brochures, case studies and testimonials. Filter the right proof, generate a public link, and share it during Leads or Sales.</p>
        </div>
        <button onClick={() => setEditing({})} className="bg-ink text-white rounded-md px-4 py-3 text-sm font-semibold flex items-center gap-2 hover:bg-terra">
          <Plus className="w-4 h-4" strokeWidth={3} /> Add Portfolio Item
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['Items', items.length],
          ['Assets', (masters.MasterPortfolioAssets || []).length],
          ['Views', totalViews],
          ['Photos', imageCount],
        ].map(([label, value]) => (
          <div key={label} className="bg-paper border border-line rounded-lg p-4">
            <div className="text-2xl font-display font-semibold ink">{value}</div>
            <div className="text-xs ink-soft mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-paper border border-line rounded-lg p-4 space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ink-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, client, city, tags..." className="w-full pl-9 pr-3 py-2.5 bg-paper border border-line rounded-md text-sm outline-none focus:border-terra" />
          </div>
          <button onClick={() => setMode('cards')} className={`px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 ${mode === 'cards' ? 'bg-ink text-white' : 'border border-line ink-soft'}`}><LayoutGrid className="w-4 h-4" /> Cards</button>
          <button onClick={() => setMode('table')} className={`px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 ${mode === 'table' ? 'bg-ink text-white' : 'border border-line ink-soft'}`}><Columns3 className="w-4 h-4" /> Table</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2">
          <PortfolioFilter label="Section" value={section} onChange={setSection} options={['All', ...PORTFOLIO_SECTIONS]} />
          <PortfolioFilter label="Category" value={category} onChange={setCategory} options={['All', ...categories]} />
          <PortfolioFilter label="Service" value={service} onChange={setService} options={['All', ...services]} />
          <PortfolioFilter label="File" value={fileType} onChange={setFileType} options={['All', ...PORTFOLIO_ASSET_TYPES]} />
          <PortfolioFilter label="Tier" value={tier} onChange={setTier} options={['All', 'Tier 1', 'Tier 2', 'Tier 3']} />
          <PortfolioFilter label="Tag" value={tag} onChange={setTag} options={['All', ...tags]} />
          <button onClick={() => { setSection('All'); setCategory('All'); setService('All'); setFileType('All'); setTier('All'); setTag('All'); setQuery(''); }} className="border border-line rounded-md px-3 py-2 text-sm ink-soft hover:ink">Reset</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        <div>
          {mode === 'cards' ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <PortfolioCard key={item.id} item={item} onView={() => setDetail(item)} onEdit={() => setEditing(item)} onDelete={() => deleteItem(item)} onCopy={() => copyShare(item)} onWhatsApp={() => openWhatsApp(item)} onEmail={() => openEmail(item)} />
              ))}
            </div>
          ) : (
            <div className="bg-paper border border-line rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-bone/50 text-xs uppercase tracking-wider ink-faint">
                  <tr><th className="text-left p-3">Title</th><th className="text-left p-3">Category</th><th className="text-left p-3">City</th><th className="text-left p-3">Service</th><th className="text-left p-3">Files</th><th className="text-right p-3">Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} onClick={() => setDetail(item)} className="border-t border-line-soft hover:bg-bone/30 cursor-pointer">
                      <td className="p-3 font-semibold ink">{item.title}</td>
                      <td className="p-3 ink-soft">{item.projectCategory}</td>
                      <td className="p-3 ink-soft">{item.city} · {item.tier_category}</td>
                      <td className="p-3 ink-soft">{item.serviceType}</td>
                      <td className="p-3 ink-soft">{item.fileTypes.join(', ') || 'Write-up'}</td>
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={(e) => { e.stopPropagation(); setDetail(item); }} className="p-2 rounded border border-line hover:bg-bone" title="View"><Eye className="w-4 h-4" /></button>
                          <button onClick={(e) => { e.stopPropagation(); copyShare(item); }} className="p-2 rounded border border-line hover:bg-bone" title="Copy link"><LinkIcon className="w-4 h-4" /></button>
                          <button onClick={(e) => { e.stopPropagation(); setEditing(item); }} className="p-2 rounded border border-line hover:bg-bone" title="Edit"><Edit3 className="w-4 h-4" /></button>
                          <button onClick={(e) => { e.stopPropagation(); deleteItem(item); }} className="p-2 rounded border border-terra text-terra hover:bg-terra-soft" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {filtered.length === 0 && <div className="bg-paper border border-line border-dashed rounded-lg p-10 text-center ink-soft">No portfolio items match these filters.</div>}
        </div>
        <div className="space-y-4">
          <PortfolioSideList title="Recently added" items={recent} onOpen={setDetail} />
          <PortfolioSideList title="Most shared" items={mostShared} onOpen={setDetail} />
          <div className="bg-paper border border-line rounded-lg p-4">
            <div className="text-xs font-mono uppercase tracking-widest ink-faint mb-2">Fullscreen preview</div>
            <p className="text-sm ink-soft leading-relaxed">Images attached to a portfolio item are shown in display order. Open any item and use Fullscreen Gallery to present it like a clean PPT.</p>
          </div>
        </div>
      </div>

      {editing && <PortfolioItemModal item={editing.id ? editing : null} masters={masters} setMasters={setMasters} currentProfile={currentProfile} onClose={() => setEditing(null)} />}
      {detail && <PortfolioDetailModal item={detail} masters={masters} setMasters={setMasters} currentProfile={currentProfile} onClose={() => setDetail(null)} onEdit={() => { setEditing(detail); setDetail(null); }} onGallery={() => setGallery(detail)} />}
      {gallery && <PortfolioFullscreenGallery item={gallery} assets={getPortfolioAssets(masters, gallery.id)} onClose={() => setGallery(null)} />}
    </div>
  );
}

function PortfolioFilter({ label, value, onChange, options }) {
  return (
    <label className="min-w-0 bg-paper border border-line rounded-md px-2 py-1.5 flex items-center gap-2 focus-within:border-terra">
      <span className="text-[10px] font-mono uppercase tracking-wider ink-faint shrink-0">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm ink outline-none">
        {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </label>
  );
}

function PortfolioCard({ item, onView, onEdit, onDelete, onCopy, onWhatsApp, onEmail }) {
  const isDraft = String(item.contentStatus || item.portfolioStatus || '').toLowerCase() === 'draft';
  return (
    <div onClick={onView} className="bg-paper border border-line rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer">
      <div className="block w-full aspect-[4/3] bg-bone overflow-hidden text-left">
        {item.cover ? <img src={item.cover} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center ink-faint"><ImageIcon className="w-8 h-8" /></div>}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-widest ink-faint">{item.projectCategory || 'Portfolio'}</div>
            <h3 className="font-display text-lg ink font-semibold leading-tight mt-1">{item.title}</h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isDraft && <span className="text-[10px] px-2 py-1 rounded bg-terra-soft text-terra font-semibold">Draft</span>}
            <span className="text-[10px] px-2 py-1 rounded bg-bone ink-soft">{item.fileTypes[0] || 'Write-up'}</span>
          </div>
        </div>
        <p className="text-xs ink-soft mt-2 line-clamp-2">{item.shortWriteup}</p>
        <div className="text-[11px] ink-faint mt-3 flex items-center gap-1.5 flex-wrap">
          <MapPin className="w-3 h-3" /> {item.city || 'City'} · {item.tier_category || 'Tier'}
          <span>· {item.serviceType || 'Service'}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {item.tagsList.slice(0, 4).map((t) => <span key={t} className="text-[10px] px-2 py-1 rounded-full bg-bone/70 ink-soft">{t}</span>)}
        </div>
        <div className="flex items-center gap-1.5 mt-4">
          <button onClick={(e) => { e.stopPropagation(); onCopy(); }} className="px-2.5 py-2 rounded border border-line hover:bg-bone text-xs font-semibold flex items-center gap-1"><LinkIcon className="w-3.5 h-3.5" /> Copy</button>
          <button onClick={(e) => { e.stopPropagation(); onWhatsApp(); }} className="px-2.5 py-2 rounded border border-line hover:bg-bone text-xs font-semibold flex items-center gap-1"><Send className="w-3.5 h-3.5" /> WhatsApp</button>
          <button onClick={(e) => { e.stopPropagation(); onEmail(); }} className="px-2.5 py-2 rounded border border-line hover:bg-bone text-xs font-semibold flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Email</button>
          <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="ml-auto p-2 rounded border border-line hover:bg-bone" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 rounded border border-terra text-terra hover:bg-terra-soft" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>
    </div>
  );
}

function PortfolioSideList({ title, items, onOpen }) {
  return (
    <div className="bg-paper border border-line rounded-lg p-4">
      <div className="text-xs font-mono uppercase tracking-widest ink-faint mb-3">{title}</div>
      <div className="space-y-2">
        {items.map((item) => (
          <button key={item.id} onClick={() => onOpen(item)} className="w-full text-left border border-line-soft rounded-md p-2 hover:bg-bone/50">
            <div className="text-sm ink font-semibold line-clamp-1">{item.title}</div>
            <div className="text-[11px] ink-soft mt-0.5">{item.city || 'City'} · {Number(item.shareCount || 0)} shares</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function PortfolioItemModal({ item, masters, setMasters, currentProfile, onClose }) {
  const [draft, setDraft] = React.useState(() => item || {
    id: `pf-${Date.now()}`,
    title: '',
    projectName: '',
    clientName: '',
    projectCategory: '',
    propertyType: '',
    serviceType: '',
    city: '',
    state_ut: '',
    tier_category: '',
    projectSize: '',
    yearCompleted: String(new Date().getFullYear()),
    projectType: '',
    scopeOfWork: '',
    area: '',
    shortWriteup: '',
    challenge: '',
    solution: '',
    outcome: '',
    tags: [],
    section: 'Project Portfolio',
    coverImageUrl: '',
    visibilityStatus: 'Private',
    contentStatus: 'Draft',
    createdBy: currentProfile?.user?.name || currentProfile?.name || 'Studio',
    createdDate: new Date().toISOString(),
    updatedDate: new Date().toISOString(),
    shareCount: 0,
  });
  const [galleryUrls, setGalleryUrls] = React.useState(() => getPortfolioAssets(masters, draft.id).filter((a) => String(a.asset_type).toLowerCase() === 'image').map((a) => a.file_url || a.thumbnail_url).join('\n'));
  const [uploadedImages, setUploadedImages] = React.useState([]);
  const [coverUploadName, setCoverUploadName] = React.useState('');
  const [portfolioUploadBusy, setPortfolioUploadBusy] = React.useState(false);
  const [portfolioUploadNote, setPortfolioUploadNote] = React.useState('');
  const [draftSaveState, setDraftSaveState] = React.useState(item?.id ? 'saved' : 'idle');
  const [lastDraftSavedAt, setLastDraftSavedAt] = React.useState(item?.updatedDate || item?.updated_at || '');
  const [extraAssetType, setExtraAssetType] = React.useState('PDF');
  const [extraAssetName, setExtraAssetName] = React.useState('');
  const [extraAssetUrl, setExtraAssetUrl] = React.useState('');

  const categories = getMasterProjectCategoryOptions(masters);
  const propertyTypes = draft.projectCategory
    ? getPropertyTypeOptionsForCategory(masters, draft.projectCategory)
    : (masters.MasterPropertyType || []).map((p) => p.value || p.name || p.label).filter(Boolean);
  const services = (masters.MasterServiceTypes || []).map((s) => s.value || s.name).filter(Boolean);
  const update = (field, value) => setDraft((d) => ({ ...d, [field]: value }));

  const handleDirectImageUpload = async (event) => {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('image/'));
    if (!files.length) return;
    setPortfolioUploadBusy(true);
    setPortfolioUploadNote('');
    const loaded = await Promise.all(files.map(async (file, index) => {
      try {
        const stored = await uploadPortfolioStorageFile(file, {
          portfolioItemId: draft.id,
          folder: 'images',
          order: uploadedImages.length + index + 1,
        });
        return {
          name: file.name,
          size: file.size,
          url: stored.publicUrl,
          storageBucket: stored.storageBucket,
          storagePath: stored.storagePath,
          storageMode: 'supabase-storage',
          uploadedAt: new Date().toISOString(),
        };
      } catch (error) {
        const fallbackUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        setPortfolioUploadNote(`Supabase upload did not complete, so this image is temporarily embedded for demo: ${error?.message || 'unknown error'}`);
        return {
          name: file.name,
          size: file.size,
          url: fallbackUrl,
          storageMode: 'embedded-fallback',
          uploadError: error?.message || 'Supabase upload failed',
          uploadedAt: new Date().toISOString(),
        };
      }
    }));
    setUploadedImages((prev) => [...prev, ...loaded]);
    event.target.value = '';
    setPortfolioUploadBusy(false);
  };

  const handleCoverImageUpload = async (event) => {
    const file = Array.from(event.target.files || []).find((f) => f.type.startsWith('image/'));
    if (!file) return;
    setPortfolioUploadBusy(true);
    setPortfolioUploadNote('');
    try {
      const stored = await uploadPortfolioStorageFile(file, {
        portfolioItemId: draft.id,
        folder: 'images',
        order: 0,
      });
      update('coverImageUrl', stored.publicUrl);
      update('coverImageStorageBucket', stored.storageBucket);
      update('coverImageStoragePath', stored.storagePath);
      update('coverImageStorageMode', 'supabase-storage');
      setCoverUploadName(`${file.name} · Supabase`);
    } catch (error) {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      update('coverImageUrl', dataUrl);
      update('coverImageStorageBucket', '');
      update('coverImageStoragePath', '');
      update('coverImageStorageMode', 'embedded-fallback');
      setCoverUploadName(`${file.name} · temporary local preview`);
      setPortfolioUploadNote(`Supabase cover upload did not complete, so the cover is temporarily embedded for demo: ${error?.message || 'unknown error'}`);
    } finally {
      setPortfolioUploadBusy(false);
    }
    event.target.value = '';
  };

  const persistPortfolioDraft = ({ closeAfterSave = false, requireTitle = false, markComplete = false } = {}) => {
    const title = (draft.title || draft.projectName || '').trim();
    if (!title) {
      if (requireTitle) alert('Please add a portfolio title or project name.');
      return false;
    }
    const now = new Date().toISOString();
    const linkedImages = galleryUrls.split('\n').map((u) => u.trim()).filter(Boolean).map((url) => ({
      url,
      name: '',
      storageBucket: String(url).includes(`${PORTFOLIO_STORAGE_BUCKET}/`) ? PORTFOLIO_STORAGE_BUCKET : '',
      storagePath: '',
      storageMode: getPortfolioStorageMode(url),
    }));
    const directImages = uploadedImages.map((img) => ({
      url: img.url,
      name: img.name,
      size: img.size,
      storageBucket: img.storageBucket || '',
      storagePath: img.storagePath || '',
      storageMode: img.storageMode || getPortfolioStorageMode(img.url, img.storagePath),
      uploadError: img.uploadError || '',
    }));
    const imageAssets = [...linkedImages, ...directImages].map((image, index) => ({
      id: `pa-img-${draft.id}-${index + 1}`,
      portfolioItemId: draft.id,
      asset_type: 'Image',
      file_name: image.name || `Gallery Image ${index + 1}`,
      file_url: image.url,
      external_url: '',
      thumbnail_url: image.url,
      display_order: index + 1,
      is_primary: index === 0,
      storage_bucket: image.storageBucket || '',
      storage_path: image.storagePath || '',
      storage_mode: image.storageMode || getPortfolioStorageMode(image.url, image.storagePath),
      upload_error: image.uploadError || '',
      file_size: image.size || 0,
      created_at: now,
    }));
    const extraAssets = extraAssetUrl.trim() ? [{
      id: `pa-${Date.now()}`,
      portfolioItemId: draft.id,
      asset_type: extraAssetType,
      file_name: extraAssetName || extraAssetType,
      file_url: '',
      external_url: extraAssetUrl.trim(),
      thumbnail_url: '',
      display_order: imageAssets.length + 1,
      is_primary: false,
      created_at: now,
    }] : [];
    const coverStorageMode = getPortfolioStorageMode(draft.coverImageUrl, draft.coverImageStoragePath || draft.cover_image_storage_path);
    const nextItem = {
      ...draft,
      title,
      tags: normalizePortfolioTags(draft.tags),
      visibilityStatus: draft.visibilityStatus || 'Private',
      contentStatus: markComplete ? 'Saved' : (draft.contentStatus || 'Draft'),
      portfolioStatus: markComplete ? 'Saved' : (draft.portfolioStatus || 'Draft'),
      updatedDate: now,
      coverImageStorageBucket: draft.coverImageStorageBucket || draft.cover_image_storage_bucket || '',
      coverImageStoragePath: draft.coverImageStoragePath || draft.cover_image_storage_path || '',
      coverImageStorageMode: coverStorageMode,
      cover_image_url: draft.coverImageUrl || draft.cover_image_url || '',
      cover_image_storage_bucket: draft.coverImageStorageBucket || draft.cover_image_storage_bucket || '',
      cover_image_storage_path: draft.coverImageStoragePath || draft.cover_image_storage_path || '',
      cover_image_storage_mode: coverStorageMode,
    };
    setMasters((m) => {
      const withoutCurrentAssets = (m.MasterPortfolioAssets || []).filter((a) => String(a.portfolioItemId) !== String(draft.id));
      const exists = (m.MasterPortfolioItems || []).some((p) => p.id === draft.id);
      return {
        ...m,
        MasterPortfolioItems: exists ? (m.MasterPortfolioItems || []).map((p) => p.id === draft.id ? nextItem : p) : [nextItem, ...(m.MasterPortfolioItems || [])],
        MasterPortfolioAssets: [...withoutCurrentAssets, ...imageAssets, ...extraAssets],
      };
    });
    if (markComplete) {
      setDraft((d) => ({ ...d, title, updatedDate: now, contentStatus: 'Saved', portfolioStatus: 'Saved' }));
    }
    setLastDraftSavedAt(now);
    setDraftSaveState('saved');
    if (closeAfterSave) onClose();
    return true;
  };

  React.useEffect(() => {
    const title = (draft.title || draft.projectName || '').trim();
    if (!title) {
      setDraftSaveState('idle');
      return undefined;
    }
    setDraftSaveState('saving');
    const timer = window.setTimeout(() => {
      persistPortfolioDraft({ closeAfterSave: false, requireTitle: false, markComplete: false });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [draft, galleryUrls, uploadedImages]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveDraft = () => {
    persistPortfolioDraft({ closeAfterSave: false, requireTitle: true, markComplete: false });
  };

  const save = () => {
    persistPortfolioDraft({ closeAfterSave: true, requireTitle: true, markComplete: true });
  };

  const deletePortfolioItem = () => {
    if (!item?.id) return;
    const confirmed = window.confirm(`Delete portfolio item "${item.title || item.projectName || item.id}"? This will remove its assets, tags, share links, and view events from this workspace.`);
    if (!confirmed) return;
    setMasters((m) => deletePortfolioItemFromMasters(m, item.id));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-ink/55 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-paper border border-line rounded-lg shadow-xl w-full max-w-5xl max-h-[92vh] overflow-y-auto scrollbar-thin p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest ink-faint">Portfolio Item</div>
            <h3 className="font-display text-2xl ink">{item ? 'Edit portfolio item' : 'Add portfolio item'}</h3>
            <div className="text-xs ink-soft mt-1">
              {(draft.title || draft.projectName || '').trim()
                ? `${draftSaveState === 'saving' ? 'Auto-saving draft...' : 'Draft saved'}${lastDraftSavedAt ? ` · ${new Date(lastDraftSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}`
                : 'Add a title or project name to create a draft card automatically.'}
            </div>
          </div>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <InputBox label="Title" value={draft.title} onChange={(v) => update('title', v)} />
          <InputBox label="Project Name" value={draft.projectName} onChange={(v) => update('projectName', v)} />
          <InputBox label="Client Name" value={draft.clientName} onChange={(v) => update('clientName', v)} />
          <SelectBox label="Section" value={draft.section || 'Project Portfolio'} onChange={(v) => update('section', v)} options={PORTFOLIO_SECTIONS} />
          <SelectBox label="Project Category" value={draft.projectCategory} onChange={(v) => { update('projectCategory', v); update('propertyType', ''); }} options={categories} />
          <SelectBox label="Property Type" value={draft.propertyType} onChange={(v) => update('propertyType', v)} options={propertyTypes} />
          <SelectBox label="Service Type" value={draft.serviceType} onChange={(v) => update('serviceType', v)} options={services} />
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider ink-faint mb-1">City</label>
            <CitySelectWithAdd
              value={draft.city}
              onChange={(city, row) => {
                setDraft((d) => ({
                  ...d,
                  city,
                  state_ut: row?.state_ut || d.state_ut,
                  tier_category: row?.tier_category || d.tier_category,
                }));
              }}
              masters={masters}
              setMasters={setMasters}
            />
          </div>
          <InputBox label="State / UT" value={draft.state_ut} onChange={(v) => update('state_ut', v)} />
          <SelectBox label="City Tier" value={draft.tier_category} onChange={(v) => update('tier_category', v)} options={['Tier 1', 'Tier 2', 'Tier 3']} />
          <InputBox label="Project Size" value={draft.projectSize} onChange={(v) => update('projectSize', v)} />
          <InputBox label="Year Completed" value={draft.yearCompleted} onChange={(v) => update('yearCompleted', v)} />
          <InputBox label="Project Type" value={draft.projectType} onChange={(v) => update('projectType', v)} />
          <InputBox label="Area" value={draft.area} onChange={(v) => update('area', v)} />
          <div className="md:col-span-2">
            <InputBox label="Cover Image URL" value={draft.coverImageUrl} onChange={(v) => { update('coverImageUrl', v); setCoverUploadName(''); }} wide />
            <div className="mt-2 border border-line rounded-lg p-3 bg-bone/30">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="text-sm font-semibold ink">Upload cover image directly</div>
                  <div className="text-xs ink-soft mt-0.5">This becomes the portfolio card cover, detail-page hero, and public-page hero.</div>
                </div>
                <label className="cursor-pointer inline-flex items-center gap-2 border border-line bg-paper rounded-md px-3 py-2 text-sm font-semibold ink hover:bg-bone">
                  {portfolioUploadBusy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload cover
                  <input type="file" accept="image/*" onChange={handleCoverImageUpload} className="hidden" />
                </label>
              </div>
              {draft.coverImageUrl && (
                <div className="mt-3 flex items-start gap-3">
                  <img src={draft.coverImageUrl} alt="" className="w-28 h-20 rounded border border-line object-cover bg-paper" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs ink font-semibold">{coverUploadName || 'Cover image selected'}</div>
                    <div className="text-[10px] ink-faint mt-1 break-all">{String(draft.coverImageUrl).startsWith('data:') ? 'Direct upload stored in portfolio data' : draft.coverImageUrl}</div>
                    <button onClick={() => { update('coverImageUrl', ''); setCoverUploadName(''); }} className="text-[11px] text-terra font-semibold mt-2">Remove cover</button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <InputBox label="Tags (comma separated)" value={normalizePortfolioTags(draft.tags).join(', ')} onChange={(v) => update('tags', v)} wide />
          <TextBox label="Scope of Work" value={draft.scopeOfWork} onChange={(v) => update('scopeOfWork', v)} />
          <TextBox label="Short Write-up" value={draft.shortWriteup} onChange={(v) => update('shortWriteup', v)} />
          <TextBox label="Challenge" value={draft.challenge} onChange={(v) => update('challenge', v)} />
          <TextBox label="Solution" value={draft.solution} onChange={(v) => update('solution', v)} />
          <TextBox label="Outcome" value={draft.outcome} onChange={(v) => update('outcome', v)} />
          <div className="md:col-span-2">
            <label className="block text-xs font-mono uppercase tracking-wider ink-faint mb-1">Photoshoot / gallery images</label>
            <div className="border border-line rounded-lg p-3 bg-bone/30 mb-2">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="text-sm font-semibold ink">Upload images directly</div>
                  <div className="text-xs ink-soft mt-0.5">Select multiple images. They will appear in the fullscreen gallery in the order selected.</div>
                </div>
                <label className="cursor-pointer inline-flex items-center gap-2 bg-ink text-white rounded-md px-3 py-2 text-sm font-semibold hover:bg-terra">
                  {portfolioUploadBusy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload images
                  <input type="file" accept="image/*" multiple onChange={handleDirectImageUpload} className="hidden" />
                </label>
              </div>
              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3">
                  {uploadedImages.map((img, index) => (
                    <div key={`${img.name}-${index}`} className="relative border border-line rounded overflow-hidden bg-paper">
                      <img src={img.url} alt="" className="w-full aspect-square object-cover" />
                      <button
                        onClick={() => setUploadedImages((prev) => prev.filter((_, i) => i !== index))}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-ink/80 text-white flex items-center justify-center"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <div className="p-1 text-[9px] ink-soft truncate">{img.name}</div>
                      {img.storageMode === 'supabase-storage' && <div className="px-1 pb-1 text-[8px] text-moss font-semibold">Supabase</div>}
                      {img.storageMode === 'embedded-fallback' && <div className="px-1 pb-1 text-[8px] text-terra font-semibold">Local fallback</div>}
                    </div>
                  ))}
                </div>
              )}
              {portfolioUploadNote && (
                <div className="mt-2 text-[10px] text-terra leading-relaxed">{portfolioUploadNote}</div>
              )}
              <div className="text-[10px] ink-faint mt-2">
                Images upload to Supabase Storage bucket <span className="font-mono">portfolio-assets</span>. If Supabase is offline, the app keeps a temporary local preview so the demo flow does not break.
              </div>
            </div>
            <label className="block text-xs font-mono uppercase tracking-wider ink-faint mb-1">Or paste public image URLs, one per line</label>
            <textarea value={galleryUrls} onChange={(e) => setGalleryUrls(e.target.value)} rows={4} placeholder="Use direct image URLs only. Google Drive view links usually do not render as images." className="w-full bg-paper border border-line rounded-md px-3 py-2 text-sm outline-none focus:border-terra" />
          </div>
          <div className="md:col-span-2 bg-bone/40 border border-line-soft rounded-lg p-3">
            <div className="text-xs font-mono uppercase tracking-wider ink-faint mb-2">Attach PDF / PPT / Video / External Link</div>
            <div className="grid md:grid-cols-[160px_1fr_1.4fr] gap-2">
              <SelectBox label="Type" value={extraAssetType} onChange={setExtraAssetType} options={PORTFOLIO_ASSET_TYPES} />
              <InputBox label="File Name" value={extraAssetName} onChange={setExtraAssetName} />
              <InputBox label="URL" value={extraAssetUrl} onChange={setExtraAssetUrl} />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          {item?.id && (
            <button
              onClick={deletePortfolioItem}
              className="mr-auto px-4 py-2 rounded border border-terra text-terra text-sm font-semibold flex items-center gap-2 hover:bg-terra-soft"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          )}
          <button onClick={onClose} className="px-4 py-2 rounded border border-line text-sm font-semibold ink-soft">Cancel</button>
          <button onClick={saveDraft} className="px-4 py-2 rounded border border-line bg-paper text-sm font-semibold ink flex items-center gap-2 hover:bg-bone"><Save className="w-4 h-4" /> Save draft</button>
          <button onClick={save} className="px-5 py-2 rounded bg-ink text-white text-sm font-semibold flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
        </div>
      </div>
    </div>
  );
}

function InputBox({ label, value, onChange, wide }) {
  return <div className={wide ? 'md:col-span-2' : ''}><label className="block text-xs font-mono uppercase tracking-wider ink-faint mb-1">{label}</label><input value={value || ''} onChange={(e) => onChange(e.target.value)} className="w-full bg-paper border border-line rounded-md px-3 py-2 text-sm outline-none focus:border-terra" /></div>;
}
function SelectBox({ label, value, onChange, options }) {
  return <div><label className="block text-xs font-mono uppercase tracking-wider ink-faint mb-1">{label}</label><select value={value || ''} onChange={(e) => onChange(e.target.value)} className="w-full bg-paper border border-line rounded-md px-3 py-2 text-sm outline-none focus:border-terra"><option value="">Select...</option>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select></div>;
}
function TextBox({ label, value, onChange }) {
  return <div><label className="block text-xs font-mono uppercase tracking-wider ink-faint mb-1">{label}</label><textarea value={value || ''} onChange={(e) => onChange(e.target.value)} rows={4} className="w-full bg-paper border border-line rounded-md px-3 py-2 text-sm outline-none focus:border-terra" /></div>;
}

function PortfolioDetailModal({ item, masters, setMasters, currentProfile, onClose, onEdit, onGallery }) {
  const assets = getPortfolioAssets(masters, item.id);
  const link = getPortfolioPublicLink(masters, item.id);
  const createLink = async () => {
    const next = createPortfolioShareLink(masters, setMasters, item, currentProfile);
    try { await navigator.clipboard.writeText(next.public_url || next.publicUrl); } catch (_) {}
    alert('Public portfolio link copied.');
  };
  const deletePortfolioItem = () => {
    const confirmed = window.confirm(`Delete portfolio item "${item.title || item.projectName || item.id}"? This will remove its assets, share links, and view events from this workspace.`);
    if (!confirmed) return;
    setMasters((m) => deletePortfolioItemFromMasters(m, item.id));
    onClose();
  };
  const files = assets.filter((a) => String(a.asset_type).toLowerCase() !== 'image');
  return (
    <div className="fixed inset-0 bg-ink/55 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-paper border border-line rounded-lg shadow-xl w-full max-w-5xl max-h-[92vh] overflow-y-auto scrollbar-thin" onClick={(e) => e.stopPropagation()}>
        <div className="aspect-[16/6] bg-bone overflow-hidden rounded-t-lg">{getPortfolioCover(item, assets) && <img src={getPortfolioCover(item, assets)} alt="" className="w-full h-full object-cover" />}</div>
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div><div className="text-xs font-mono uppercase tracking-widest ink-faint">{item.projectCategory} · {item.city} · {item.tier_category}</div><h2 className="font-display text-3xl ink mt-1">{item.title}</h2><p className="text-sm ink-soft mt-2 max-w-3xl">{item.shortWriteup}</p></div>
            <button onClick={onClose}><X className="w-5 h-5" /></button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={createLink} className="px-3 py-2 bg-ink text-white rounded text-sm font-semibold flex items-center gap-2"><LinkIcon className="w-4 h-4" /> {link ? 'Copy Link' : 'Create Link'}</button>
            <button onClick={onGallery} className="px-3 py-2 border border-line rounded text-sm font-semibold flex items-center gap-2"><Presentation className="w-4 h-4" /> Fullscreen Gallery</button>
            <button onClick={onEdit} className="px-3 py-2 border border-line rounded text-sm font-semibold flex items-center gap-2"><Edit3 className="w-4 h-4" /> Edit</button>
            <button onClick={deletePortfolioItem} className="px-3 py-2 border border-terra text-terra rounded text-sm font-semibold flex items-center gap-2 hover:bg-terra-soft"><Trash2 className="w-4 h-4" /> Delete</button>
          </div>
          <div className="grid md:grid-cols-4 gap-3">
            {['projectName', 'clientName', 'propertyType', 'serviceType'].map((k) => <div key={k} className="bg-bone/40 border border-line-soft rounded p-3"><div className="text-[10px] uppercase tracking-wider ink-faint">{k.replace(/([A-Z])/g, ' $1')}</div><div className="text-sm ink font-semibold mt-1">{item[k] || '-'}</div></div>)}
          </div>
          <div className="border border-line rounded-lg p-4">
            <div className="space-y-5 text-sm leading-relaxed">
              {[
                ['Project Type', item.projectType || [item.projectCategory, item.propertyType].filter(Boolean).join(' / ')],
                ['Scope of Work', item.scopeOfWork],
                ['Area', item.area || item.projectSize],
                ['Challenge', item.challenge],
                ['Solution', item.solution],
                ['Outcome', item.outcome],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-base font-semibold ink">{label}</div>
                  <p className="ink-soft whitespace-pre-wrap mt-1">{value || '-'}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-widest ink-faint mb-2">Assets</div>
            <div className="grid md:grid-cols-3 gap-3">
              {assets.map((a) => <a key={a.id} href={a.external_url || a.file_url || a.fileUrl || '#'} target="_blank" rel="noopener noreferrer" className="border border-line rounded-lg p-3 hover:bg-bone/40"><div className="text-sm ink font-semibold">{a.file_name}</div><div className="text-xs ink-soft mt-1">{a.asset_type}</div></a>)}
              {assets.length === 0 && <div className="text-sm ink-soft">No files attached yet.</div>}
            </div>
          </div>
          {link && <div className="bg-moss-soft border border-line rounded-lg p-3 text-sm ink">Tracking: {Number(link.total_views || 0)} total views · {Number(link.unique_views || 0)} unique · Last viewed {link.last_viewed_at ? new Date(link.last_viewed_at).toLocaleString() : 'not yet'}</div>}
        </div>
      </div>
    </div>
  );
}

function PortfolioFullscreenGallery({ item, assets, onClose }) {
  const images = assets.filter((a) => String(a.asset_type || a.assetType).toLowerCase() === 'image');
  const [index, setIndex] = React.useState(0);
  const current = images[index];
  const next = (delta) => setIndex((i) => (i + delta + images.length) % images.length);
  if (!images.length) return <div className="fixed inset-0 z-[70] bg-ink/80 flex items-center justify-center text-white" onClick={onClose}>No gallery images yet.</div>;
  return (
    <div className="fixed inset-0 z-[70] bg-ink text-white flex flex-col" onClick={onClose}>
      <div className="h-16 px-5 flex items-center justify-between bg-black/30" onClick={(e) => e.stopPropagation()}>
        <div><div className="text-xs opacity-70">Portfolio Gallery</div><div className="font-display text-lg">{item.title}</div></div>
        <div className="flex items-center gap-3"><span className="text-sm">{index + 1} / {images.length}</span><button onClick={onClose}><X className="w-6 h-6" /></button></div>
      </div>
      <div className="flex-1 relative flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <img src={current.file_url || current.thumbnail_url} alt="" className="max-w-full max-h-full object-contain" />
        <button onClick={() => next(-1)} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 flex items-center justify-center"><ChevronLeft /></button>
        <button onClick={() => next(1)} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 flex items-center justify-center"><ChevronRight /></button>
      </div>
    </div>
  );
}

function PublicPortfolioView({ token, masters, setMasters }) {
  const link = (masters.MasterPortfolioShareLinks || []).find((l) => l.token === token && l.is_active !== false);
  const item = link ? (masters.MasterPortfolioItems || []).find((p) => String(p.id) === String(link.portfolioItemId || link.portfolio_item_id)) : null;
  const assets = item ? getPortfolioAssets(masters, item.id) : [];
  const [galleryOpen, setGalleryOpen] = React.useState(false);

  React.useEffect(() => {
    if (!link || !item) return;
    let visitorId = '';
    try {
      visitorId = localStorage.getItem('studio-os-portfolio-visitor-id') || `pv-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      localStorage.setItem('studio-os-portfolio-visitor-id', visitorId);
    } catch (_) {
      visitorId = `pv-${Date.now()}`;
    }
    const now = new Date().toISOString();
    const pastEvents = masters.MasterPortfolioViewEvents || [];
    const uniqueSeen = pastEvents.some((e) => String(e.share_link_id || e.shareLinkId) === String(link.id) && e.visitor_id === visitorId);
    const event = {
      id: `pve-${Date.now()}`,
      share_link_id: link.id,
      portfolio_item_id: item.id,
      visitor_id: visitorId,
      session_id: `ps-${Date.now()}`,
      device_type: /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
      browser: navigator.userAgent.includes('Safari') ? 'Safari/Chrome' : 'Browser',
      user_agent: navigator.userAgent,
      opened_at: now,
      last_activity_at: now,
      duration_seconds: 0,
      is_currently_viewing: true,
    };
    setMasters((m) => ({
      ...m,
      MasterPortfolioShareLinks: (m.MasterPortfolioShareLinks || []).map((l) => l.id === link.id ? {
        ...l,
        total_views: Number(l.total_views || 0) + 1,
        unique_views: Number(l.unique_views || 0) + (uniqueSeen ? 0 : 1),
        last_viewed_at: now,
        currently_viewing_count: Number(l.currently_viewing_count || 0) + 1,
        updated_at: now,
      } : l),
      MasterPortfolioViewEvents: [...(m.MasterPortfolioViewEvents || []), event],
    }));
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!link || !item) {
    return <div className="min-h-screen flex items-center justify-center p-6"><div className="bg-paper border border-line rounded-lg p-8 max-w-md text-center"><h1 className="font-display text-2xl ink">Portfolio link not available</h1><p className="text-sm ink-soft mt-2">This portfolio link may have expired or been turned off.</p></div></div>;
  }
  const images = assets.filter((a) => String(a.asset_type).toLowerCase() === 'image');
  const files = assets.filter((a) => String(a.asset_type).toLowerCase() !== 'image');
  return (
    <div className="min-h-screen bg-paper">
      <div className="aspect-[16/7] bg-bone overflow-hidden">{getPortfolioCover(item, assets) && <img src={getPortfolioCover(item, assets)} alt="" className="w-full h-full object-cover" />}</div>
      <main className="max-w-5xl mx-auto px-5 py-8 space-y-8">
        <div>
          <div className="text-xs uppercase tracking-[0.22em] ink-faint">{item.projectCategory} · {item.city} · {item.yearCompleted}</div>
          <h1 className="font-display text-4xl md:text-5xl ink mt-2">{item.title}</h1>
          <p className="text-lg ink-soft mt-3 max-w-3xl">{item.shortWriteup}</p>
        </div>
        <div className="grid md:grid-cols-4 gap-3">
          {[item.propertyType, item.serviceType, item.projectSize, item.tier_category].map((v, i) => <div key={i} className="border border-line rounded-lg p-4"><div className="text-sm ink font-semibold">{v || '-'}</div></div>)}
        </div>
        <section className="border border-line rounded-lg p-5">
          <div className="space-y-6 text-base leading-relaxed">
            {[
              ['Project Type', item.projectType || [item.projectCategory, item.propertyType].filter(Boolean).join(' / ')],
              ['Scope of Work', item.scopeOfWork],
              ['Area', item.area || item.projectSize],
              ['Challenge', item.challenge],
              ['Solution', item.solution],
              ['Outcome', item.outcome],
            ].map(([label, value]) => (
              <div key={label}>
                <h2 className="font-display text-xl ink">{label}</h2>
                <p className="text-sm ink-soft mt-2 whitespace-pre-wrap">{value || '-'}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <div className="flex items-center justify-between mb-3"><h2 className="font-display text-2xl ink">Gallery</h2>{images.length > 0 && <button onClick={() => setGalleryOpen(true)} className="px-3 py-2 bg-ink text-white rounded text-sm font-semibold">Fullscreen</button>}</div>
          <div className="grid md:grid-cols-3 gap-3">{images.map((a) => <img key={a.id} src={a.file_url || a.thumbnail_url} alt="" className="rounded-lg border border-line aspect-[4/3] object-cover w-full" />)}</div>
        </section>
        <section>
          <h2 className="font-display text-2xl ink mb-3">Files and videos</h2>
          <div className="grid md:grid-cols-3 gap-3">{files.map((a) => <a key={a.id} href={a.external_url || a.file_url} target="_blank" rel="noopener noreferrer" className="border border-line rounded-lg p-4 hover:bg-bone/40"><div className="font-semibold ink">{a.file_name}</div><div className="text-sm ink-soft mt-1">{a.asset_type}</div></a>)}</div>
        </section>
      </main>
      {galleryOpen && <PortfolioFullscreenGallery item={item} assets={assets} onClose={() => setGalleryOpen(false)} />}
    </div>
  );
}

function PortfolioPickerModal({ open, lead, deal, projects = [], masters, setMasters, currentProfile, onAttachProofs, onClose }) {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState(lead?.projectCategory || deal?.projectCategory || 'All');
  const [tag, setTag] = React.useState('All');
  const [source, setSource] = React.useState('All');
  const [selectedIds, setSelectedIds] = React.useState([]);
  const target = deal || lead || {};
  React.useEffect(() => {
    if (!open) return;
    const existingProofIds = Array.from(new Set((target.portfolioProofs || []).flatMap(portfolioProofSelectionKeys)));
    setSelectedIds(existingProofIds);
    setCategory(target.projectCategory || 'All');
    setTag('All');
    setSource('All');
    setQuery('');
  }, [open, target.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null;
  const catalog = getPortfolioProofCatalog(masters, projects, currentProfile);
  const categories = getMasterProjectCategoryOptions(masters);
  const existingProofIdSet = new Set((target.portfolioProofs || []).flatMap(portfolioProofSelectionKeys));
  const tags = Array.from(new Set(catalog.flatMap((item) => normalizePortfolioTags(item.tags)))).filter(Boolean).sort();
  const items = catalog.filter((item) => {
    const itemTags = normalizePortfolioTags(item.tags);
    const matchesQuery = !query.trim() || fuzzyRecordMatch(query, [item.title, item.projectCategory, item.propertyType, item.city, item.serviceType, ...itemTags]);
    const matchesCategory = category === 'All' || item.projectCategory === category;
    const matchesTag = tag === 'All' || itemTags.includes(tag);
    const matchesSource = source === 'All' || (source === 'Portfolio' ? item._sourceType !== 'project' : item._sourceType === 'project');
    return matchesQuery && matchesCategory && matchesTag && matchesSource;
  });
  const selectedIdSet = new Set(selectedIds.map((id) => String(id)));
  const selected = catalog.filter((i) => selectedIdSet.has(String(i.id)));
  const selectAllShown = () => {
    setSelectedIds((ids) => Array.from(new Set([...ids.map(String), ...items.map((item) => String(item.id))])));
  };
  const selectMatching = () => {
    const categoryKey = normalizeStageKey(target.projectCategory || '');
    const propertyKey = normalizeStageKey(target.propertyType || '');
    const cityKey = normalizeStageKey(target.city || '');
    const matches = items.filter((item) => {
      const sameCategory = categoryKey && normalizeStageKey(item.projectCategory) === categoryKey;
      const sameProperty = propertyKey && normalizeStageKey(item.propertyType) === propertyKey;
      const sameCity = cityKey && normalizeStageKey(item.city) === cityKey;
      return sameCategory || sameProperty || sameCity;
    });
    const rows = matches.length ? matches : items;
    setSelectedIds((ids) => Array.from(new Set([...ids.map(String), ...rows.map((item) => String(item.id))])));
  };
  const clearSelection = () => setSelectedIds([]);
  const toggleSelection = (itemId) => {
    const key = String(itemId);
    setSelectedIds((ids) => {
      const asStrings = ids.map(String);
      return asStrings.includes(key) ? asStrings.filter((id) => id !== key) : [...asStrings, key];
    });
  };
  const attachSelectedToEntity = (materializedItems) => {
    const proofRows = materializedItems.map((item) => ({
      id: item.id,
      title: item.title,
      projectCategory: item.projectCategory,
      propertyType: item.propertyType,
      city: item.city,
      sourceProjectId: item.sourceProjectId || '',
      attachedAt: new Date().toISOString(),
      attachedBy: currentProfile?.user?.name || currentProfile?.name || 'Studio',
    }));
    onAttachProofs?.(proofRows);
    if (deal?.id) {
      setMasters((m) => ({
        ...m,
        MasterSalesDeals: (m.MasterSalesDeals || []).map((row) => {
          if (String(row.id) !== String(deal.id)) return row;
          const existingIds = new Set((row.portfolioProofs || []).map((proof) => String(proof.id)));
          return {
            ...row,
            portfolioProofs: [...proofRows.filter((proof) => !existingIds.has(String(proof.id))), ...(row.portfolioProofs || [])],
            updatedOn: new Date().toISOString(),
          };
        }),
      }));
    } else if (lead?.id) {
      setMasters((m) => ({
        ...m,
        MasterLeads: (m.MasterLeads || []).map((row) => {
          if (String(row.id) !== String(lead.id)) return row;
          const existingIds = new Set((row.portfolioProofs || []).map((proof) => String(proof.id)));
          return {
            ...row,
            portfolioProofs: [...proofRows.filter((proof) => !existingIds.has(String(proof.id))), ...(row.portfolioProofs || [])],
            updatedOn: new Date().toISOString(),
          };
        }),
      }));
    }
  };
  const ensureLinks = () => {
    let mastersForLinks = masters;
    const rows = selected.map((rawItem) => {
      const materialized = materializePortfolioProofItem(mastersForLinks, setMasters, rawItem, currentProfile);
      mastersForLinks = materialized.mastersForLink;
      const link = createPortfolioShareLink(mastersForLinks, setMasters, materialized.item, currentProfile);
      mastersForLinks = {
        ...mastersForLinks,
        MasterPortfolioShareLinks: [...(mastersForLinks.MasterPortfolioShareLinks || []), link],
      };
      return { item: materialized.item, link };
    });
    attachSelectedToEntity(rows.map((row) => row.item));
    return rows;
  };
  const copy = async () => {
    const rows = ensureLinks().map(({ item, link }) => `${item.title}: ${link.public_url || link.publicUrl}`);
    try { await navigator.clipboard.writeText(rows.join('\n')); } catch (_) {}
    alert('Selected portfolio proof attached and links copied.');
  };
  const whatsapp = () => {
    const rows = ensureLinks();
    const message = `Hi ${lead?.name || deal?.clientName || ''}, sharing relevant project references from our portfolio:\n\n${rows.map(({ item, link }) => `${item.title}\n${item.shortWriteup || ''}\n${link.public_url || link.publicUrl}`).join('\n\n')}`;
    window.open(buildWhatsAppUrl(lead?.mobile || '', message), '_blank');
  };
  const email = () => {
    const rows = ensureLinks();
    const body = `Hi ${lead?.name || deal?.clientName || ''},\n\nSharing relevant project references that may help you understand our design approach:\n\n${rows.map(({ item, link }) => `${item.title}\n${item.shortWriteup || ''}\n${link.public_url || link.publicUrl}`).join('\n\n')}\n\nRegards,\nStudio Team`;
    window.location.href = `mailto:${lead?.email || ''}?subject=${encodeURIComponent('Relevant Project References')}&body=${encodeURIComponent(body)}`;
  };
  const portfolioItems = items.filter((item) => item._sourceType !== 'project');
  const projectReferenceItems = items.filter((item) => item._sourceType === 'project');
  const proofGroups = [
    {
      key: 'portfolio',
      title: 'Completed portfolio references',
      subtitle: 'Finished portfolio records with case-study images, gallery assets, or share links.',
      items: portfolioItems,
      show: source !== 'Projects',
    },
    {
      key: 'project-db',
      title: 'Projects currently underway / project references',
      subtitle: 'Live project cards available as references. Add covers or renders before sending when image proof matters.',
      items: projectReferenceItems,
      show: source !== 'Portfolio',
    },
  ].filter((group) => group.show && group.items.length);
  const renderProofCard = (item) => {
    const checked = selectedIdSet.has(String(item.id));
    const alreadyAttached = existingProofIdSet.has(String(item.id));
    const itemTags = normalizePortfolioTags(item.tags);
    const coverUrl = getPortfolioCover(item, getPortfolioAssets(masters, item.id));
    const isProjectReference = item._sourceType === 'project';
    return (
      <button
        key={item.id}
        onClick={() => toggleSelection(item.id)}
        className={`text-left border rounded-lg p-3 transition-colors ${checked ? 'border-terra bg-terra-soft' : 'border-line hover:bg-bone/40'}`}
      >
        <div className="flex items-start gap-3">
          <span className={`mt-1 w-5 h-5 rounded border flex items-center justify-center shrink-0 ${checked ? 'bg-terra border-terra text-white' : 'bg-paper border-line text-transparent'}`}>
            {checked && <Check className="w-3 h-3" />}
          </span>
          <div className="w-20 h-16 rounded-md border border-line-soft bg-bone/60 overflow-hidden shrink-0">
            {coverUrl ? (
              <img src={coverUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[9px] font-mono uppercase tracking-wider ink-faint text-center px-2">
                No image
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="font-semibold ink leading-tight">{item.title}</div>
              <div className="flex items-center gap-1 shrink-0">
                {alreadyAttached && <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-moss-soft text-moss">Attached</span>}
                <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-bone border border-line-soft ink-soft">{isProjectReference ? 'Project DB' : 'Portfolio'}</span>
              </div>
            </div>
            <div className={`text-[10px] font-mono uppercase tracking-wider mt-1 ${checked ? 'text-terra' : 'ink-faint'}`}>{checked ? 'Ticked for sending' : 'Unticked - available'}</div>
            <div className="text-xs ink-soft mt-1">{[item.projectCategory, item.propertyType, item.city].filter(Boolean).join(' · ') || 'Project reference'}</div>
            <p className="text-xs ink-soft mt-2 line-clamp-2">{item.shortWriteup}</p>
            {!coverUrl && isProjectReference && <div className="mt-2 text-[10px] text-terra">No cover yet. Add a render/photo in Portfolio before sending if visual proof is needed.</div>}
            {itemTags.length > 0 && <div className="flex flex-wrap gap-1 mt-2">{itemTags.slice(0, 4).map((t) => <span key={t} className="text-[9px] px-1.5 py-0.5 rounded bg-paper border border-line-soft ink-soft">{t}</span>)}</div>}
          </div>
        </div>
      </button>
    );
  };
  return (
    <div className="fixed inset-0 bg-ink/55 z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-paper border border-line rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest ink-faint">Attach Portfolio Proof</div>
            <h3 className="font-display text-2xl ink">Pick references for {lead?.name || deal?.clientName || 'this enquiry'}</h3>
            <div className="text-xs ink-soft mt-1">Showing Portfolio / Brand Assets plus existing project records. Project categories come from MasterProjectCategory.</div>
          </div>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <div className="grid md:grid-cols-[1fr_180px_160px_150px] gap-2 mb-3">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, city, category, tags..." className="border border-line rounded-md px-3 py-2 text-sm outline-none focus:border-terra" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-line rounded-md px-3 py-2 text-sm bg-paper outline-none focus:border-terra">
            <option value="All">All categories</option>
            {categories.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select value={tag} onChange={(e) => setTag(e.target.value)} className="border border-line rounded-md px-3 py-2 text-sm bg-paper outline-none focus:border-terra">
            <option value="All">All tags</option>
            {tags.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select value={source} onChange={(e) => setSource(e.target.value)} className="border border-line rounded-md px-3 py-2 text-sm bg-paper outline-none focus:border-terra">
            <option value="All">All sources</option>
            <option value="Portfolio">Portfolio library</option>
            <option value="Projects">Existing projects</option>
          </select>
        </div>
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3 rounded-lg bg-bone/55 border border-line-soft px-3 py-2">
          <div className="text-xs ink-soft">
            <span className="font-semibold ink">{selectedIds.length}</span> selected · pick multiple references, then copy/send together.
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={selectMatching} className="px-2.5 py-1.5 rounded border border-line bg-paper text-[11px] font-semibold ink hover:bg-bone">Select matching</button>
            <button type="button" onClick={selectAllShown} className="px-2.5 py-1.5 rounded border border-line bg-paper text-[11px] font-semibold ink hover:bg-bone">Select all shown</button>
            <button type="button" onClick={clearSelection} className="px-2.5 py-1.5 rounded border border-line bg-paper text-[11px] font-semibold ink-soft hover:bg-bone">Clear</button>
          </div>
        </div>
        <div className="space-y-5">
          {proofGroups.map((group) => (
            <section key={group.key} className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-px bg-line flex-1" />
                <div className="text-center">
                  <div className="text-[10px] font-mono uppercase tracking-[0.18em] ink-faint">{group.title}</div>
                  <div className="text-[10px] ink-soft mt-0.5">{group.subtitle}</div>
                </div>
                <div className="h-px bg-line flex-1" />
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {group.items.map(renderProofCard)}
              </div>
            </section>
          ))}
          {items.length === 0 && <div className="border border-line border-dashed rounded-lg p-8 text-center ink-soft">No matching portfolio proof. Try All categories or clear the search.</div>}
        </div>
        <div className="flex justify-end gap-2 mt-5"><button onClick={copy} disabled={!selectedIds.length} className="px-3 py-2 border border-line rounded text-sm font-semibold"><Copy className="w-4 h-4 inline mr-1" /> Copy</button><button onClick={whatsapp} disabled={!selectedIds.length} className="px-3 py-2 border border-line rounded text-sm font-semibold"><Send className="w-4 h-4 inline mr-1" /> WhatsApp</button><button onClick={email} disabled={!selectedIds.length} className="px-3 py-2 bg-ink text-white rounded text-sm font-semibold"><FileText className="w-4 h-4 inline mr-1" /> Email</button></div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* =========== VENDOR PANEL SCREEN — Phase 5.6 ====================== */
/* =========== Phase 9.1.51 — wrapped with sub-tabs ================== */
/* ================================================================== */

function VendorPanelScreen({ masters, setMasters, projects, onAdd, onUpdate, onDelete, currentRoleCode, currentProfile, selectedVendorId, setSelectedVendorId, onJumpToProject }) {
  /* Phase 9.1.51 — sub-tab state. Default: 'vendors' (the original directory).
     Other tabs: 'labour' / 'material' / 'equipment' showing catalog tables. */
