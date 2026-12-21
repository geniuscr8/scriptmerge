import { create } from 'zustand';

export const useStore = create((set, get) => ({
  // User state
  user: null,
  isAuthenticated: false,

  // Preferences (stored in localStorage)
  preferences: {
    theme: 'dark',
    codeFormat: 'human', // 'human' | 'minified' | 'pretty'
    autoSave: true,
    autoFix: false,
    notifications: true,
    language: 'en',
    keyBindings: 'vscode',
    fontSize: 'medium',
  },

  // Workspace/Projects
  projects: [],
  currentProject: null,

  // Merge Settings
  mergeSettings: {
    deduplicateScripts: true,
    preserveComments: true,
    errorHandling: 'strict', // 'strict' | 'permissive' | 'skip'
    codeFormatter: 'none', // 'none' | 'prettier' | 'eslint'
    sortScripts: 'alphabetical', // 'alphabetical' | 'file'
    groupByFile: true,
    separator: '\n\n',
    addHeader: true,
    headerTemplate: '// ScriptMerge - Merged {fileName} ({scriptCount} scripts)',
  },

  // UI State
  sidebarOpen: true,
  isSignModalOpen: false,
  undoStack: [],
  redoStack: [],

  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => set({ user: null, isAuthenticated: false, currentProject: null }),

  updatePreference: (key, value) => set((state) => ({
    preferences: {
      ...state.preferences,
      [key]: value,
    },
    // Persist to localStorage
  })),

  loadPreferences: () => {
    try {
      const stored = localStorage.getItem('scriptmerge_preferences');
      if (stored) {
        set({ preferences: JSON.parse(stored) });
      }
    } catch (e) {
      console.error('Failed to load preferences:', e);
    }
  },

  savePreferences: () => {
    const state = get();
    localStorage.setItem('scriptmerge_preferences', JSON.stringify(state.preferences));
  },

  addProject: (project) => set((state) => ({
    projects: [project, ...state.projects],
  })),

  setCurrentProject: (project) => set({ currentProject: project }),

  updateMergeSettings: (settings) => set((state) => ({
    mergeSettings: {
      ...state.mergeSettings,
      ...settings,
    },
  })),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  undo: () => {
    const { undoStack, redoStack } = get();
    if (undoStack.length > 0) {
      const action = undoStack.pop();
      action.undo();
      set({ redoStack: [action, ...redoStack] });
    }
  },

  redo: () => {
    const { undoStack, redoStack } = get();
    if (redoStack.length > 0) {
      const action = redoStack[0];
      redoStack.shift();
      action.redo();
      set({ undoStack: [...undoStack, action] });
    }
  },

  recordUndoableAction: (action) => set((state) => ({
    undoStack: [...state.undoStack.slice(0, 20), action], // Keep last 20 actions
    redoStack: [],
  })),

  setTheme: (theme) => set((state) => {
    const newState = { ...state, preferences: { ...state.preferences, theme: theme } };
    newState.savePreferences();
    return newState;
  }),
}));
