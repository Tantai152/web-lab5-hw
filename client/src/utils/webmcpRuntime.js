const TOOLS = new Map();
let interactionHandler = null;

/**
 * Polyfill for navigator.modelContext when the browser doesn't expose it natively.
 * Provides a safe in-memory registry for WebMCP tools.
 */
const modelContextPolyfill = {
  registerTool(tool) {
    if (!tool || !tool.name || !tool.execute) {
      throw new Error('Tool must have name and execute properties');
    }
    TOOLS.set(tool.name, tool);
    return tool;
  },

  unregisterTool(toolName) {
    const existed = TOOLS.has(toolName);
    TOOLS.delete(toolName);
    return existed;
  },

  listTools() {
    return Array.from(TOOLS.values()).map((t) => ({
      name: t.name,
      description: t.description,
      readOnlyHint: t.readOnlyHint,
      inputSchema: t.inputSchema,
    }));
  },

  async invokeTool(toolName, args) {
    const tool = TOOLS.get(toolName);
    if (!tool) {
      throw new Error(`Tool not found: ${toolName}`);
    }
    return await tool.execute(args);
  },

  setInteractionHandler(handler) {
    interactionHandler = handler;
  },

  async requestUserInteraction(options) {
    if (!options || !options.type) {
      throw new Error('requestUserInteraction requires { type, prompt }');
    }
    if (options.type === 'confirm') {
      if (interactionHandler) {
        return await interactionHandler(options);
      }
      const confirmed = window.confirm(options.prompt || 'Confirm this action?');
      if (!confirmed) {
        throw new Error('Action canceled by user');
      }
      return { confirmed: true };
    }
    throw new Error(`Unsupported interaction type: ${options.type}`);
  },
};

// Install polyfill only if navigator.modelContext is not already present.
if (typeof navigator !== 'undefined' && !('modelContext' in navigator)) {
  Object.defineProperty(navigator, 'modelContext', {
    value: modelContextPolyfill,
    configurable: true,
    writable: false,
  });
}

export default modelContextPolyfill;
export { modelContextPolyfill };