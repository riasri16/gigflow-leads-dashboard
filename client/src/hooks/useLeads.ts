import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { Lead, LeadFilters, LeadFormData, PaginationMeta, ApiResponse } from '../types';

export const useLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = useCallback(async (filters: LeadFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('page', String(filters.page));
      params.set('limit', '10');
      params.set('sort', filters.sort);
      if (filters.search) params.set('search', filters.search);
      if (filters.status) params.set('status', filters.status);
      if (filters.source) params.set('source', filters.source);

      const res = await api.get<ApiResponse<Lead[]>>(`/leads?${params.toString()}`);
      setLeads(res.data.data ?? []);
      setMeta(res.data.meta ?? null);
    } catch {
      setError('Failed to fetch leads. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createLead = async (data: LeadFormData): Promise<boolean> => {
    try {
      await api.post('/leads', data);
      toast.success('Lead created successfully!');
      return true;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to create lead';
      toast.error(msg);
      return false;
    }
  };

  const updateLead = async (id: string, data: Partial<LeadFormData>): Promise<boolean> => {
    try {
      await api.put(`/leads/${id}`, data);
      toast.success('Lead updated successfully!');
      return true;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to update lead';
      toast.error(msg);
      return false;
    }
  };

  const deleteLead = async (id: string): Promise<boolean> => {
    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead deleted');
      return true;
    } catch {
      toast.error('Failed to delete lead');
      return false;
    }
  };

  const exportCSV = async (): Promise<void> => {
    try {
      const res = await api.get('/leads/export', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leads.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  return { leads, meta, isLoading, error, fetchLeads, createLead, updateLead, deleteLead, exportCSV };
};
