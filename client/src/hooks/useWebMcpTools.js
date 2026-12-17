import { useEffect } from 'react';
import { WEBMCP_TOOLS } from '../tools/webmcpTools.js';

/**
 * Registers all 3 WebMCP tools on mount and unregisters them on unmount.
 * Guards against browsers that don't expose navigator.modelContext.
 */
export function useWebMcpTools() {
  useEffect(() => {
    if (!('modelContext' in navigator)) {
      console.warn('navigator.modelContext not available — WebMCP tools not registered.');
      return;
    }

    const { modelContext } = navigator;

    // Register all 3 tools.
    WEBMCP_TOOLS.forEach((tool) => modelContext.registerTool(tool));

    // Cleanup: unregister all tools on unmount.
    return () => {
      WEBMCP_TOOLS.forEach((tool) => modelContext.unregisterTool(tool.name));
    };
  }, []);
}