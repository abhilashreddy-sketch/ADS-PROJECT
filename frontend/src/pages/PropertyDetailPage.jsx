import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bath, BedDouble, Heart, MapPin, Maximize2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, formatINR } from '../services/api';

export function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [tree, setTree] = useState('avl');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (selectedTree = tree) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getProperty(id, selectedTree);
      setData(res);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tree);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tree]);

  const handleFavorite = async () => {
    if (!user) return navigate('/login');
    const res = await api.toggleFavorite(id);
    setData((prev) => ({
      ...prev,
      property: { ...prev.property, is_favorite: res.favorited },
    }));
  };

  const handleStatusToggle = async () => {
    const next = data.property.status === 'sold' ? 'available' : 'sold';
    const res = await api.updatePropertyStatus(id, next);
    setData((prev) => ({ ...prev, property: { ...prev.property, status: res.property.status } }));
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete Property #${id}?`)) return;
    await api.deleteProperty(id);
    navigate('/properties');
  };

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">Loading property #{id} via C++ tree…</div>;
  if (error || !data?.property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-red-700 font-semibold">{error || 'Property not found.'}</p>
        <Link to="/properties" className="mt-4 inline-block text-sm font-semibold text-[#0284c7] hover:underline">
          ← Back to Properties
        </Link>
      </div>
    );
  }

  const p = data.property;
  const canEdit = user && (user.role === 'admin' || user.id === p.owner_id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/properties" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0284c7]">
        <ArrowLeft className="h-4 w-4" /> Back to Listings
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-72 w-full bg-slate-900 sm:h-96">
          {p.image_url && (
            <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
          )}
          <div className="absolute left-4 top-4 flex gap-2">
            <span className="rounded-full bg-[#0f172a]/90 px-3 py-1 font-mono text-xs font-semibold text-white">
              ID #{p.id}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                p.status === 'sold' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {p.status}
            </span>
          </div>
          <button
            type="button"
            onClick={handleFavorite}
            aria-label="Toggle favorite"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow hover:text-red-500"
          >
            <Heart className={`h-5 w-5 ${p.is_favorite ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[1fr_300px]">
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{p.name}</h1>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-[#0284c7]" />
                {p.location}, {p.city}, {p.state}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 border-y border-slate-100 py-3 text-sm text-slate-700">
              <span className="inline-flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-slate-400" /> {p.bedrooms} Bedrooms</span>
              <span className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4 text-slate-400" /> {p.bathrooms} Bathrooms</span>
              <span className="inline-flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-slate-400" /> {p.area} sqft</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{p.type}</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{p.furnishing}</span>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {p.description || 'No description provided.'}
            </p>

            {/* Real C++ Engine Search Trace */}
            <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4 text-xs text-sky-200">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-white">C++17 Tree Lookup Trace</span>
                <select
                  value={tree}
                  onChange={(e) => setTree(e.target.value)}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-white"
                >
                  <option value="bst">BST</option>
                  <option value="avl">AVL Tree</option>
                  <option value="rb">Red-Black Tree</option>
                </select>
              </div>
              <div className="font-mono space-y-1">
                <div>Comparisons: <strong className="text-white">{data.operation.comparisons}</strong> · Time: <strong className="text-white">{data.operation.elapsedUs.toFixed(1)} µs</strong></div>
                <div className="text-emerald-300">Path: {data.operation.searchPath.join(' → ')}</div>
              </div>
            </div>
          </div>

          <aside className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <div className="text-xs text-slate-500">Asking Price</div>
              <div className="font-mono text-2xl font-bold text-[#0f172a]">{formatINR(p.price)}</div>
            </div>
            <div className="border-t border-slate-200 pt-3 text-xs text-slate-600">
              <div className="font-semibold text-slate-900">Owner / Listed By</div>
              <div>{p.owner_name || 'PropertyIndex Admin'}</div>
            </div>
            {canEdit && (
              <div className="space-y-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={handleStatusToggle}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Mark as {p.status === 'sold' ? 'Available' : 'Sold'}
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete Property
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
