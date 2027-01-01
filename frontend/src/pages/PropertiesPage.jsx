import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bath,
  BedDouble,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  Maximize2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, formatINR } from '../services/api';

const EMPTY_FORM = {
  id: '',
  name: '',
  location: '',
  city: 'Hyderabad',
  state: 'Telangana',
  price: '',
  bedrooms: '3',
  bathrooms: '2',
  area: '1400',
  type: 'Apartment',
  furnishing: 'Semi-Furnished',
  status: 'available',
  image_url: '',
  description: '',
};

export function PropertiesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [viewMode, setViewMode] = useState('cards');
  const [filters, setFilters] = useState({
    q: '',
    location: '',
    city: '',
    type: 'All',
    status: 'all',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    sortBy: 'id',
    page: 1,
    limit: 9,
  });
  const [searchId, setSearchId] = useState('');
  const [searchTree, setSearchTree] = useState('avl');
  const [searchResult, setSearchResult] = useState(null);
  const [rangeLo, setRangeLo] = useState('1001');
  const [rangeHi, setRangeHi] = useState('1015');
  const [rangeRes, setRangeRes] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toast, setToast] = useState(null);

  const notify = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchList = async (override = filters) => {
    try {
      const data = await api.getProperties(override);
      setList(data.properties || []);
      setStats(data.stats);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: data.properties?.length || 0 });
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExactSearch = async (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    try {
      const res = await api.getProperty(Number(searchId), searchTree);
      setSearchResult({ found: true, tree: searchTree, op: res.operation, record: res.property });
    } catch (err) {
      setSearchResult({
        found: false,
        tree: searchTree,
        op: err.response?.data?.operation,
        error: err.response?.data?.error || err.message,
      });
    }
  };

  const handleRangeQuery = async (e) => {
    e.preventDefault();
    try {
      const res = await api.rangeQuery(searchTree, Number(rangeLo), Number(rangeHi));
      setRangeRes(res);
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  const handleFavorite = async (id) => {
    if (!user) return navigate('/login');
    try {
      const res = await api.toggleFavorite(id);
      setList((prev) => prev.map((p) => (p.id === id ? { ...p, is_favorite: res.favorited } : p)));
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      id: String(p.id),
      name: p.name,
      location: p.location,
      city: p.city || 'Hyderabad',
      state: p.state || 'Telangana',
      price: String(p.price),
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms ?? 2),
      area: String(p.area),
      type: p.type || 'Apartment',
      furnishing: p.furnishing || 'Semi-Furnished',
      status: p.status || 'available',
      image_url: p.image_url || '',
      description: p.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      id: Number(form.id),
      price: Number(form.price),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area),
    };
    try {
      if (editingId !== null) {
        await api.updateProperty(editingId, payload);
        notify('success', `Updated property #${payload.id} in SQLite & all 3 C++ trees.`);
      } else {
        await api.createProperty(payload);
        notify('success', `Inserted property #${payload.id} into SQLite & all 3 C++ trees.`);
      }
      setModalOpen(false);
      fetchList();
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete property #${p.id} (${p.name})?`)) return;
    try {
      await api.deleteProperty(p.id);
      notify('success', `Deleted property #${p.id} from SQLite & all 3 trees.`);
      fetchList();
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  const canModify = (p) => !p.owner_id || !user || user.role === 'admin' || user.id === p.owner_id;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Listings &amp; Smart Search</h1>
          <p className="text-sm text-slate-600">
            SQLite-persisted listings synchronized live across custom C++17 BST, AVL &amp; Red-Black trees.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button type="button" onClick={() => setViewMode('cards')} aria-label="Card view" className={`rounded p-1.5 ${viewMode === 'cards' ? 'bg-[#0f172a] text-white' : 'text-slate-500'}`}><LayoutGrid className="h-4 w-4" /></button>
            <button type="button" onClick={() => setViewMode('table')} aria-label="Table view" className={`rounded p-1.5 ${viewMode === 'table' ? 'bg-[#0f172a] text-white' : 'text-slate-500'}`}><List className="h-4 w-4" /></button>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369a1]"
          >
            <Plus className="h-4 w-4" /> Add Property
          </button>
        </div>
      </div>

      {toast && (
        <div role="status" className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${toast.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {toast.msg}
        </div>
      )}

      {/* C++ Tree Search & Range Query */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleExactSearch} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900">Exact Property ID Search (C++ Tree Index)</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <input type="number" placeholder="e.g. 1003" value={searchId} onChange={(e) => setSearchId(e.target.value)} className="w-32 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm" />
            <select value={searchTree} onChange={(e) => setSearchTree(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
              <option value="bst">BST</option>
              <option value="avl">AVL Tree</option>
              <option value="rb">Red-Black Tree</option>
            </select>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800">
              <Search className="h-3.5 w-3.5" /> Search
            </button>
          </div>
          {searchResult && (
            <div className="mt-2.5 rounded-lg bg-slate-50 p-2.5 font-mono text-xs">
              {searchResult.found ? (
                <div className="text-emerald-700">
                  FOUND via {searchResult.tree.toUpperCase()} ({searchResult.op.comparisons} cmp, {searchResult.op.elapsedUs.toFixed(1)} µs) · Path: {searchResult.op.searchPath.join(' → ')}{' '}
                  <Link to={`/properties/${searchResult.record.id}`} className="ml-2 font-sans font-semibold text-[#0284c7] underline">Open</Link>
                </div>
              ) : (
                <div className="text-red-700">{searchResult.error}</div>
              )}
            </div>
          )}
        </form>

        <form onSubmit={handleRangeQuery} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900">Inclusive Property ID Range Query</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input type="number" value={rangeLo} onChange={(e) => setRangeLo(e.target.value)} className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm" />
            <span className="text-xs text-slate-500">to</span>
            <input type="number" value={rangeHi} onChange={(e) => setRangeHi(e.target.value)} className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm" />
            <button type="submit" className="rounded-lg bg-[#0284c7] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]">Query Range</button>
          </div>
          {rangeRes && (
            <div className="mt-2.5 rounded-lg bg-slate-50 p-2.5 font-mono text-xs text-slate-700">
              {rangeRes.operation.event}: {(rangeRes.extra || []).map((x) => x.id).join(', ') || 'none'}
            </div>
          )}
        </form>
      </div>

      {/* Combined Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wide text-slate-500">
            Showing {list.length} of {stats?.filtered ?? 0} matching ({stats?.total ?? 0} total)
          </span>
          <button
            type="button"
            onClick={() => {
              const reset = { q: '', location: '', city: '', type: 'All', status: 'all', minPrice: '', maxPrice: '', bedrooms: '', sortBy: 'id', page: 1, limit: 9 };
              setFilters(reset);
              fetchList(reset);
            }}
            className="font-semibold text-[#0284c7] hover:underline"
          >
            Clear Filters
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          <input placeholder="Keyword / ID" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
          <input placeholder="Location" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
            <option value="All">All Types</option>
            <option>Apartment</option><option>Villa</option><option>Penthouse</option><option>Studio</option><option>Plot</option>
          </select>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
            <option value="all">All Status</option><option value="available">Available</option><option value="sold">Sold</option>
          </select>
          <input type="number" placeholder="Min Price" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
          <input type="number" placeholder="Max Price" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
          <select value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
            <option value="id">Sort: ID</option><option value="newest">Sort: Newest</option><option value="price_asc">Price: Low → High</option><option value="price_desc">Price: High → Low</option>
          </select>
          <button type="button" onClick={() => fetchList({ ...filters, page: 1 })} className="rounded-lg bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
            Apply
          </button>
        </div>
      </div>

      {/* Cards or Table */}
      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No properties match your filters. Try clearing filters or add a new listing.
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <article key={p.id} className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:border-[#0ea5e9] hover:shadow-md">
              <div className="relative h-48 bg-slate-200">
                <Link to={`/properties/${p.id}`}>
                  <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-[1.02]" loading="lazy" />
                </Link>
                <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                  <span className="rounded-md bg-[#0f172a]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">#{p.id}</span>
                  <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${p.status === 'sold' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>{p.status}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleFavorite(p.id)}
                  aria-label={`Favorite ${p.name}`}
                  className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow hover:text-red-500"
                >
                  <Heart className={`h-4 w-4 ${p.is_favorite ? 'fill-red-500 text-red-500' : ''}`} />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/properties/${p.id}`} className="font-bold text-slate-900 hover:text-[#0284c7]">{p.name}</Link>
                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">{p.type}</span>
                </div>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5 text-[#0284c7]" />{p.location}, {p.city || 'Hyderabad'}</p>
                <div className="mt-2 font-mono text-lg font-bold text-[#0f172a]">{formatINR(p.price)}</div>
                <div className="mt-2 flex items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1"><BedDouble className="h-3.5 w-3.5" />{p.bedrooms}</span>
                  <span className="inline-flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{p.bathrooms ?? 2}</span>
                  <span className="inline-flex items-center gap-1"><Maximize2 className="h-3.5 w-3.5" />{p.area} sqft</span>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 mt-3">
                  <Link to={`/properties/${p.id}`} className="text-xs font-semibold text-[#0284c7] hover:underline">View Details →</Link>
                  {canModify(p) && (
                    <div className="flex gap-1">
                      <button type="button" onClick={() => openEdit(p)} aria-label={`Edit ${p.id}`} className="rounded border border-slate-200 p-1 text-slate-500 hover:text-[#0284c7]"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => handleDelete(p)} aria-label={`Delete ${p.id}`} className="rounded border border-slate-200 p-1 text-slate-500 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <th className="px-4 py-3">ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {list.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#0284c7]">{p.id}</td>
                  <td className="px-4 py-2.5"><Link to={`/properties/${p.id}`} className="font-semibold hover:text-[#0284c7]">{p.name}</Link></td>
                  <td className="px-4 py-2.5 text-slate-600">{p.location}</td>
                  <td className="px-4 py-2.5 font-mono">{formatINR(p.price)}</td>
                  <td className="px-4 py-2.5"><span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${p.status === 'sold' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>{p.status}</span></td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(p)} className="rounded border border-slate-200 p-1 text-slate-500 hover:text-[#0284c7]"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => handleDelete(p)} className="rounded border border-slate-200 p-1 text-slate-500 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => {
              const next = { ...filters, page: pagination.page - 1 };
              setFilters(next);
              fetchList(next);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-slate-600">
            Page {pagination.page} / {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => {
              const next = { ...filters, page: pagination.page + 1 };
              setFilters(next);
              fetchList(next);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSubmit} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{editingId !== null ? `Edit Property #${editingId}` : 'Add New Property'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close"><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Property ID *</span><input required type="number" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" /></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Status</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5"><option value="available">Available</option><option value="sold">Sold</option></select></label>
              <label className="col-span-2 flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Title / Name *</span><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" /></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Location *</span><input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" /></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">City</span><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" /></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Price (INR) *</span><input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" /></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Type</span><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5"><option>Apartment</option><option>Villa</option><option>Penthouse</option><option>Studio</option><option>Plot</option></select></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Bedrooms</span><input type="number" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" /></label>
              <label className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Area (sqft)</span><input type="number" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" /></label>
              <label className="col-span-2 flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Image URL (optional — auto-assigned if blank)</span><input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs" /></label>
              <label className="col-span-2 flex flex-col gap-1"><span className="text-xs font-medium text-slate-600">Description</span><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" /></label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369a1]">{editingId !== null ? 'Save Changes' : 'Insert Property'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
