// ============================================================
// useWebSocket — Real-time WebSocket connection hook
// ============================================================

import { useEffect, useRef, useCallback, useState } from 'react';
import { WS_URL } from '../utils/constants';

/**
 * Hook that manages a WebSocket connection to the GeoGuard backend.
 * Automatically reconnects on disconnect.
 *
 * @param {string} token - JWT token for auth
 * @param {Object} handlers — Event handlers { onPositionUpdate, onNewAlert, onAlertUpdate }
 * @returns {{ connected: boolean, send: Function }}
 */
export default function useWebSocket(token, handlers = {}) {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const handlersRef = useRef(handlers);
  const reconnectTimer = useRef(null);

  // Keep handlers ref current
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const connect = useCallback(() => {
    if (!token) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(`${WS_URL}?token=${token}`);

      ws.onopen = () => {
        console.log('🔌 WebSocket conectado');
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const { type, data } = JSON.parse(event.data);
          const h = handlersRef.current;

          switch (type) {
            case 'position:update':
              h.onPositionUpdate?.(data);
              break;
            case 'alert:new':
              h.onNewAlert?.(data);
              break;
            case 'alert:update':
              h.onAlertUpdate?.(data);
              break;
            case 'connection':
              console.log('🛡️', data.message);
              break;
          }
        } catch (err) {
          console.error('Error parsing WS message:', err);
        }
      };

      ws.onclose = () => {
        console.log('🔌 WebSocket desconectado, reintentando en 3s...');
        setConnected(false);
        wsRef.current = null;
        reconnectTimer.current = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.error('WebSocket error:', err);
        ws.close();
      };

      wsRef.current = ws;
    } catch (err) {
      console.error('Error creating WebSocket:', err);
      reconnectTimer.current = setTimeout(connect, 3000);
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.onclose = null; // prevent reconnect on cleanup
        wsRef.current.close();
      }
    };
  }, [connect]);

  const send = useCallback((type, data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, data }));
    }
  }, []);

  return { connected, send };
}
