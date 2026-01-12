import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Navigation APIs
export const getNavigation = async () => {
  const { data } = await api.get('/navigation');
  return data;
};

export const getNavigationById = async (id: string) => {
  const { data } = await api.get(`/navigation/${id}`);
  return data;
};

// Category APIs
export const getCategories = async () => {
  const { data } = await api.get('/categories');
  return data;
};

export const getCategoriesByNavigation = async (navigationId: string) => {
  const { data } = await api.get(`/categories/navigation/${navigationId}`);
  return data;
};

export const getCategoryById = async (id: string) => {
  const { data } = await api.get(`/categories/${id}`);
  return data;
};

// Product APIs
export interface ProductFilters {
  category_id?: string;
  search?: string;
  author?: string;
  page?: number;
  limit?: number;
}

export const getProducts = async (filters: ProductFilters = {}) => {
  const { data } = await api.get('/products', { params: filters });
  return data;
};

export const getProductsByCategory = async (
  categoryId: string,
  page = 1,
  limit = 20,
) => {
  const { data } = await api.get(`/products/category/${categoryId}`, {
    params: { page, limit },
  });
  return data;
};

export const getProductById = async (id: string) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const getRelatedProducts = async (id: string, limit = 5) => {
  const { data } = await api.get(`/products/${id}/related`, {
    params: { limit },
  });
  return data;
};

// Scrape APIs
export const scrapeNavigation = async () => {
  const { data } = await api.post('/scrape/navigation');
  return data;
};

export const scrapeCategory = async (categoryId: string) => {
  const { data } = await api.post(`/scrape/category/${categoryId}`);
  return data;
};

export const scrapeProductDetail = async (productId: string) => {
  const { data } = await api.post(`/scrape/product/${productId}`);
  return data;
};

// View History APIs
export interface CreateViewHistory {
  user_id?: string;
  session_id: string;
  path_json: Record<string, any>;
  path_name?: string;
}

export const createViewHistory = async (history: CreateViewHistory) => {
  const { data } = await api.post('/view-history', history);
  return data;
};

export const getViewHistoryBySession = async (sessionId: string) => {
  const { data } = await api.get(`/view-history/session/${sessionId}`);
  return data;
};

