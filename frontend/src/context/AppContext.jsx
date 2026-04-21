import React, { createContext, useContext, useState, useCallback } from 'react';
import { getGroups, getExpenses, getBalances } from '../utils/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState({ groups: false, expenses: false, balances: false });

  const fetchGroups = useCallback(async () => {
    setLoading((l) => ({ ...l, groups: true }));
    try {
      const res = await getGroups();
      setGroups(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading((l) => ({ ...l, groups: false }));
    }
  }, []);

  const fetchExpenses = useCallback(async (groupId) => {
    setLoading((l) => ({ ...l, expenses: true }));
    try {
      const res = await getExpenses(groupId);
      setExpenses(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading((l) => ({ ...l, expenses: false }));
    }
  }, []);

  const fetchBalances = useCallback(async (groupId) => {
    setLoading((l) => ({ ...l, balances: true }));
    try {
      const res = await getBalances(groupId);
      setBalanceData(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading((l) => ({ ...l, balances: false }));
    }
  }, []);

  const selectGroup = useCallback((group) => {
    setSelectedGroup(group);
    if (group) {
      fetchExpenses(group._id);
      fetchBalances(group._id);
    } else {
      setExpenses([]);
      setBalanceData(null);
    }
  }, [fetchExpenses, fetchBalances]);

  const refreshGroupData = useCallback(() => {
    if (selectedGroup) {
      fetchExpenses(selectedGroup._id);
      fetchBalances(selectedGroup._id);
    }
  }, [selectedGroup, fetchExpenses, fetchBalances]);

  return (
    <AppContext.Provider value={{
      groups, setGroups,
      selectedGroup, selectGroup,
      expenses, setExpenses,
      balanceData, setBalanceData,
      loading,
      fetchGroups,
      fetchExpenses,
      fetchBalances,
      refreshGroupData,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
