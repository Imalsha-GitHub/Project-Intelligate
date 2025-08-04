import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: number;
  email: string;
  username: string;
  role: string;
  department?: string;
  is_active: boolean;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  tokens_used?: number;
}

export interface ChatSession {
  id: number;
  title?: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface PromptTemplate {
  id: number;
  title: string;
  description?: string;
  prompt_text: string;
  category: string;
  roles?: string;
  created_at: string;
  is_active: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

interface ChatState {
  currentSession: ChatSession | null;
  sessions: ChatSession[];
  isLoading: boolean;
  setCurrentSession: (session: ChatSession | null) => void;
  setSessions: (sessions: ChatSession[]) => void;
  setLoading: (loading: boolean) => void;
  addMessage: (message: ChatMessage) => void;
}

interface AppState {
  darkMode: boolean;
  sidebarOpen: boolean;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token, user) => set({ token, user, isAuthenticated: true }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
    }),
    {
      name: "intelligate-auth",
    }
  )
);

export const useChatStore = create<ChatState>((set, get) => ({
  currentSession: null,
  sessions: [],
  isLoading: false,
  setCurrentSession: (session) => set({ currentSession: session }),
  setSessions: (sessions) => set({ sessions }),
  setLoading: (loading) => set({ isLoading: loading }),
  addMessage: (message) => {
    const { currentSession, sessions } = get();
    if (currentSession) {
      const updatedSession = {
        ...currentSession,
        messages: [...currentSession.messages, message],
        updated_at: new Date().toISOString(), // Update the timestamp
      };

      // Update the sessions array as well
      const updatedSessions = sessions.map((session) =>
        session.id === currentSession.id ? updatedSession : session
      );

      set({
        currentSession: updatedSession,
        sessions: updatedSessions,
      });
    }
  },
}));

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      darkMode: false,
      sidebarOpen: true,
      toggleDarkMode: () => {
        set((state) => {
          const newDarkMode = !state.darkMode;
          // Apply dark class to html element
          if (newDarkMode) {
            document.documentElement.classList.add("dark");
          } else {
            document.documentElement.classList.remove("dark");
          }
          return { darkMode: newDarkMode };
        });
      },
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: "intelligate-app",
      onRehydrateStorage: () => (state) => {
        // Apply dark mode class on app startup based on stored state
        if (state?.darkMode) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      },
    }
  )
);
