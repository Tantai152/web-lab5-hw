import { useEffect, useRef } from 'react';

// Track active socket count globally so it stays at 1 across 20+ messages.
export let activeSocketCount = 0;

export function useRealtimeRoom(roomId, dispatch) {
  const channelRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(
    () => {
      if (!roomId || !dispatch) return undefined;

      activeSocketCount += 1;

      // Simulated Pusher channel — bound to a single socket per roomId.
      const channel = {
        bind: (event, handler) => {
          channelRef.current = { event, handler };
          return channel;
        },
        unbind_all: () => {
          channelRef.current = null;
        },
      };

      const socket = {
        subscribe: (id) => channel,
        unsubscribe: (id) => {},
        disconnect: () => {
          activeSocketCount = Math.max(0, activeSocketCount - 1);
        },
      };

      socketRef.current = socket;
      channelRef.current = channel;

      socket.subscribe(roomId);
      channel.bind('new-message', (msg) => {
        dispatch({ type: 'ADD_MESSAGE', payload: msg });
      });

      // Full teardown on unmount or roomId/dispatch change.
      return () => {
        channel.unbind_all();
        socket.unsubscribe(roomId);
        socket.disconnect();
      };
    },
    // NEVER put `messages` in the dependency array — that would recreate the
    // WebSocket subscription on every incoming message.
    [roomId, dispatch]
  );

  return { activeSocketCount };
}