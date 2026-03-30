import { useState, useEffect, useCallback } from 'react';
import { iouAPI } from '../services/api';

export function useIOUs() {
  const [ious, setIOUs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchIOUs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await iouAPI.list();
      setIOUs(res.data.data || []);
      setNotice(res.data.notice || null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch IOUs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIOUs();
  }, [fetchIOUs]);

  const createIOU = async (ownerParty, amount, currency) => {
    const res = await iouAPI.create({ ownerParty, amount: parseFloat(amount), currency });
    await fetchIOUs();
    return res.data.data;
  };

  const transferIOU = async (contractId, newOwner) => {
    const res = await iouAPI.transfer(contractId, { newOwner });
    await fetchIOUs();
    return res.data;
  };

  const repayIOU = async (contractId) => {
    const res = await iouAPI.repay(contractId);
    await fetchIOUs();
    return res.data;
  };

  return { ious, loading, error, notice, fetchIOUs, createIOU, transferIOU, repayIOU };
}
