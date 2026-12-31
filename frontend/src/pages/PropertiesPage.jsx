import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api, formatINR } from '../services/api';

const EMPTY_FORM = {
  id: '',
  name: '',
  location: '',
  price: '',
  bedrooms: '3',
  bathrooms: '2',
  area: '1400',
  type: 'Apartment',
  description: '',
};

export function PropertiesPage() {
  const [list, setList] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ q: '', location: '', minPrice: '', maxPrice: '', bedrooms: '', sortBy: 'id', order: 'asc' });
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
  const [detail, setDetail] = useState(null);

  const notify = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchList = async (override = filters) => {
    try {
      const data = await api.getProperties(override);
      setList(data.properties);
      setStats(data.stats);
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
      price: String(p.price),
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms ?? 2),
      area: String(p.area),
      type: p.type || 'Apartment',
      description: p.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      id: Number(form.id),
      name: form.name,
      location: form.location,
      price: Number(form.price),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area),
      type: form.type,
      description: form.description,
    };
    try {
      if (editingId !== null) {
        await api.updateProperty(editingId, payload);
        notify('success', `Updated property ${payload.id} across BST, AVL & Red-Black trees.`);
      } else {
        await api.createProperty(payload);
        notify('success', `Inserted property ${payload.id} into BST, AVL & Red-Black trees.`);
      }
      setModalOpen(false);
      fetchList();
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete property #${p.id} (${p.name}) from all three trees?`)) return;
    try {
      await api.deleteProperty(p.id);
      notify('success', `Deleted property #${p.id} from BST, AVL & Red-Black trees.`);
      if (detail?.id === p.id) setDetail(null);
      fetchList();
    } catch (err) {
      notify('error', err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Management</h1>
          <p className="text-sm text-slate-600">
            Every insert, update (delete-old + insert-new for key changes), and delete synchronizes BST, AVL &amp; Red-Black trees.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
        >
          <Plus className="h-4 w-4" /> Add Property
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Tree-Indexed Exact Search & ID Range Query */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form
          onSubmit={handleExactSearch}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <h2 className="text-sm font-bold text-slate-900">Exact Property ID Search (Tree Index)</h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <input
              type="number"
              placeholder="e.g. 1003"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-36 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
            />
            <select
              value={searchTree}
              onChange={(e) => setSearchTree(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              <option value="bst">BST</option>
              <option value="avl">AVL Tree</option>
              <option value="rb">Red-Black Tree</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              <Search className="h-3.5 w-3.5" /> Search
            </button>
          </div>
          {searchResult && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 font-mono text-xs">
              {searchResult.found ? (
                <div className="space-y-1 text-slate-800">
                  <div className="font-semibold text-emerald-700">
                    FOUND via {searchResult.tree.toUpperCase()} · {searchResult.op.comparisons} comparisons · {searchResult.op.elapsedUs.toFixed(1)} µs
                  </div>
                  <div>Path: {searchResult.op.searchPath.join(' → ')}</div>
                  <div>
                    #{searchResult.record.id} {searchResult.record.name} ({searchResult.record.location}) — {formatINR(searchResult.record.price)}
                  </div>
                </div>
              ) : (
                <div className="text-red-700">
                  {searchResult.error} {searchResult.op?.searchPath?.length ? `(visited: ${searchResult.op.searchPath.join(' → ')})` : ''}
                </div>
              )}
            </div>
          )}
        </form>

        <form
          onSubmit={handleRangeQuery}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <h2 className="text-sm font-bold text-slate-900">Inclusive Property ID Range Query</h2>
          <p className="text-xs text-slate-500">Executed directly on the selected C++ tree index (not price filter).</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={rangeLo}
              onChange={(e) => setRangeLo(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm"
            />
            <span className="text-xs text-slate-500">to</span>
            <input
              type="number"
              value={rangeHi}
              onChange={(e) => setRangeHi(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#0284c7] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#0369a1]"
            >
              Query Range
            </button>
          </div>
          {rangeRes && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">
              <div className="font-semibold text-[#0284c7]">{rangeRes.operation.event}</div>
              <div className="mt-1">IDs: {(rangeRes.extra || []).map((x) => x.id).join(', ') || 'none'}</div>
            </div>
          )}
        </form>
      </div>

      {/* Application-Level Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Application-Level Filters ({stats ? `${stats.filtered} of ${stats.total}` : '—'})
          </span>
          <button
            type="button"
            onClick={() => {
              const empty = { q: '', location: '', minPrice: '', maxPrice: '', bedrooms: '', sortBy: 'id', order: 'asc' };
              setFilters(empty);
              fetchList(empty);
            }}
            className="text-xs font-medium text-[#0284c7] hover:underline"
          >
            Clear Filters
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <input
            placeholder="Keyword / ID"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            placeholder="Location"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="id">Sort: ID</option>
            <option value="price">Sort: Price</option>
            <option value="area">Sort: Area</option>
            <option value="bedrooms">Sort: Bedrooms</option>
          </select>
          <button
            type="button"
            onClick={() => fetchList(filters)}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Beds / Baths</th>
              <th className="px-4 py-3">Area (sqft)</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {list.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No matching properties found.
                </td>
              </tr>
            ) : (
              list.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-[#0284c7]">{p.id}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setDetail(p)}
                      className="font-semibold text-slate-900 hover:text-[#0284c7] hover:underline"
                    >
                      {p.name}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.location}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                      {p.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-medium">{formatINR(p.price)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {p.bedrooms} / {p.bathrooms ?? 2}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.area}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit property ${p.id}`}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-[#0284c7] hover:text-[#0284c7]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        aria-label={`Delete property ${p.id}`}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-red-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Property Detail Card */}
      {detail && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                #{detail.id} — {detail.name}
              </h3>
              <p className="text-xs text-slate-600">
                {detail.location} · {detail.type} · {detail.bedrooms} BHK · {detail.area} sqft ·{' '}
                {formatINR(detail.price)}
              </p>
              <p className="mt-2 text-sm text-slate-700">{detail.description || 'No description provided.'}</p>
            </div>
            <button
              type="button"
              onClick={() => setDetail(null)}
              className="rounded p-1 text-slate-500 hover:bg-white"
              aria-label="Close detail"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId !== null ? `Edit Property #${editingId}` : 'Add New Property'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Property ID *</span>
                <input required type="number" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Property Type</span>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5">
                  <option>Apartment</option>
                  <option>Villa</option>
                  <option>Penthouse</option>
                  <option>Studio</option>
                  <option>Plot</option>
                </select>
              </label>
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Name *</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Location *</span>
                <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Price (INR) *</span>
                <input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Bedrooms</span>
                <input type="number" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Area (sqft)</span>
                <input type="number" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono" />
              </label>
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">Description</span>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-1.5" />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369a1]">
                {editingId !== null ? 'Save Changes' : 'Insert Property'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
