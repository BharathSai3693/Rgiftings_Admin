import { useEffect, useState } from 'react';
import { API_BASE } from '../config/api';
import { normalizeOrder } from '../utils/orders';

export function useOrdersData(setToast, authUser) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [userId, setUserId] = useState(() => (authUser?.id ? String(authUser.id) : ''));

  useEffect(() => {
    if (authUser?.id) {
      setUserId(String(authUser.id));
    }
  }, [authUser?.id]);

  useEffect(() => {
    if (authUser?.id) {
      loadOrders({ userId: authUser.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser?.id]);

  const loadOrders = async ({ userId: providedUserId, adminView = false } = {}) => {
    const headers = {};
    if (authUser?.idToken) {
      headers.Authorization = `Bearer ${authUser.idToken}`;
    }

    if (adminView) {
      if (!authUser) {
        setToast({ type: 'error', message: 'Login as admin to view all orders.' });
        return;
      }
      setLoadingOrders(true);
      try {
        const response = await fetch(`${API_BASE}/orders/admin`, { headers });
        if (!response.ok) {
          throw new Error('Unable to fetch admin orders.');
        }
        const data = await response.json();
        const normalized = Array.isArray(data) ? data.map((item) => normalizeOrder(item)) : [];
        setOrders(normalized);
        setToast({ type: 'success', message: 'Orders loaded.' });
      } catch (error) {
        setToast({ type: 'error', message: error.message || 'Unable to fetch orders.' });
      } finally {
        setLoadingOrders(false);
      }
      return;
    }

    const fallbackUserId = authUser?.id ? String(authUser.id) : '';
    const targetUserId = providedUserId ?? (userId || fallbackUserId);
    if (!userId && authUser?.id) {
      setUserId(String(authUser.id));
    }
    if (!targetUserId) {
      const message = authUser ? 'Enter a user ID to load orders.' : 'Login to view your orders.';
      setToast({ type: 'error', message });
      return;
    }
    setLoadingOrders(true);
    try {
      const response = await fetch(`${API_BASE}/orders/user/${targetUserId}`, { headers });
      if (!response.ok) {
        throw new Error('Unable to fetch orders.');
      }
      const data = await response.json();
      console.log('Fetched orders response', data);
      const normalized = Array.isArray(data) ? data.map((item) => normalizeOrder(item)) : [];
      setOrders(normalized);
      setToast({ type: 'success', message: 'Orders loaded.' });
    } catch (error) {
      setToast({ type: 'error', message: error.message || 'Unable to fetch orders.' });
    } finally {
      setLoadingOrders(false);
    }
  };

  return { orders, loadingOrders, userId, setUserId, loadOrders };
}
