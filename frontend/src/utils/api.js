import axios from 'axios';

const API_URL = "https://smart-expense-backend-u7nz.onrender.com";

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Groups
export const getGroups = () => api.get('/groups');
export const createGroup = (data) => api.post('/groups', data);
export const updateMembers = (groupId, action, member) =>
  api.patch(`/groups/${groupId}/members`, { action, member });
export const deleteGroup = (id) => api.delete(`/groups/${id}`);

// Expenses
export const getExpenses = (groupId) =>
  api.get('/expenses', { params: { groupId } });
export const createExpense = (data) => api.post('/expenses', data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`);

// Balances
export const getBalances = (groupId) =>
  api.get('/balances', { params: { groupId } });

export default api;
