import { useState, useEffect, useCallback } from 'react';
import { userAPI } from '../services/api';

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userAPI.list();
      setUsers(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const searchUsers = async (query) => {
    if (!query || query.length < 2) return [];
    const res = await userAPI.search(query);
    return res.data.data || [];
  };

  return { users, loading, error, fetchUsers, searchUsers };
}
