// Tracks new orders since admin last checked
import { useState, useEffect, useCallback, useRef } from "react";
import { ordersApi } from "./api";

const KEY_ORDERS = "zg_last_order_count";
const KEY_CUSTOM = "zg_last_custom_count";
const POLL_MS    = 30_000; // 30s — mais rápido para notificações

export function useNewOrders(enabled = true) {
  const [totalOrders, setTotalOrders]       = useState(0);
  const [totalCustom, setTotalCustom]       = useState(0);
  const [newCount, setNewCount]             = useState(0);
  const [newCustomCount, setNewCustomCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const poll = useCallback(async () => {
    try {
      // Um único request para ambos os contadores
      const stats = await ordersApi.stats();
      const total       = stats.totalOrders;
      const customTotal = (stats as any).totalCustomOrders ?? 0;

      setTotalOrders(total);
      setTotalCustom(customTotal);

      const lastSeen       = parseInt(localStorage.getItem(KEY_ORDERS) || "0", 10);
      const lastSeenCustom = parseInt(localStorage.getItem(KEY_CUSTOM)  || "0", 10);
      setNewCount(Math.max(0, total - lastSeen));
      setNewCustomCount(Math.max(0, customTotal - lastSeenCustom));
    } catch {
      // ignore network errors silently
    }
  }, []);

  const markSeen = useCallback(() => {
    localStorage.setItem(KEY_ORDERS, String(totalOrders));
    setNewCount(0);
  }, [totalOrders]);

  const markSeenCustom = useCallback(() => {
    localStorage.setItem(KEY_CUSTOM, String(totalCustom));
    setNewCustomCount(0);
  }, [totalCustom]);

  useEffect(() => {
    if (!enabled) return;
    poll();
    intervalRef.current = setInterval(poll, POLL_MS);
    return () => clearInterval(intervalRef.current);
  }, [enabled, poll]);

  return { newCount, newCustomCount, totalOrders, totalCustom, markSeen, markSeenCustom, refresh: poll };
}
