import { useEffect, useState, useCallback } from 'react';
import { useLeads } from '../hooks/useLeads';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { LeadModal } from '../components/LeadModal';
import { StatusBadge, SourceBadge } from '../components/Badges';
import { Pagination } from '../components/Pagination';
import { Lead, LeadFilters, LeadFormData } from '../types';

const initialFilters: LeadFilters = { search: '', status: '', source: '', sort: 'latest', page: 1 };

export const LeadsPage = () => {
  const { leads, meta, isLoading, error, fetchLeads, createLead, updateLead, deleteLead, exportCSV } = useLeads();
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState<LeadFilters>(initialFilters);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);
  const [modalOpen, setModalOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);

  const load = useCallback(
    (f: LeadFilters) => { void fetchLeads(f); },
    [fetchLeads]
  );

  useEffect(() => {
    const updated = { ...filters, search: debouncedSearch, page: 1 };
    setFilters(updated);
    load(updated);
  }, [debouncedSearch]);

  useEffect(() => {
    load(filters);
  }, [filters.status, filters.source, filters.sort, filters.page]);

  const handleFilterChange = (key: keyof LeadFilters, value: string | number) => {
    const updated = { ...filters, [key]: value, page: 1 };
    setFilters(updated);
  };

  const handlePageChange = (page: number) => {
    const updated = { ...filters, page };
    setFilters(updated);
    load(updated);
  };

  const openAdd = () => { setEditLead(null); setModalOpen(true); };
  const openEdit = (lead: Lead) => { setEditLead(lead); setModalOpen(true); };

  const handleSubmit = async (data: LeadFormData): Promise<boolean> => {
    const ok = editLead
      ? await updateLead(editLead._id, data)
      : await createLead(data);
    if (ok) load(filters);
    return ok;
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this lead?')) return;
    const ok = await deleteLead(id);
    if (ok) load(filters);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Leads</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage and track all leads</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button onClick={() => void exportCSV()} className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
              ↓ Export CSV
            </button>
          )}
          <button onClick={openAdd} className="flex items-center gap-1.5 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            + Add Lead
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex flex-wrap gap-2 p-3 border-b border-gray-200 dark:border-gray-700">
          <input
            type="text"
            placeholder="Search by name or email..."
            className="flex-1 min-w-[180px] border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <select
            className="border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Status</option>
            {['New', 'Contacted', 'Qualified', 'Lost'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <select
            className="border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
            value={filters.source}
            onChange={(e) => handleFilterChange('source', e.target.value)}
          >
            <option value="">All Sources</option>
            {['Website', 'Instagram', 'Referral'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <select
            className="border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
          >
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100 dark:border-gray-700">
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Email</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Source</th>
                <th className="text-left px-4 py-3 font-medium">Created</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : error ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-red-500">{error}</td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">No leads found. Try adjusting filters or add a new lead.</td></tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-medium flex-shrink-0">
                          {lead.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{lead.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{lead.email}</td>
                    <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                    <td className="px-4 py-3"><SourceBadge source={lead.source} /></td>
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEdit(lead)}
                          className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        >
                          Edit
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => void handleDelete(lead._id)}
                            className="px-2 py-1 text-xs text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta && <Pagination meta={meta} onPageChange={handlePageChange} />}
      </div>

      <LeadModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        lead={editLead}
      />
    </div>
  );
};
