import {
  createContext,
  createEffect,
  createSignal,
  useContext,
  type Accessor,
  type ParentComponent,
} from "solid-js";
import { getUserByUsername, loginWithPassword } from "../lib/api";
import type { User } from "../types/api";

const TOKEN_KEY = "ablogsys_token";
const USERNAME_KEY = "ablogsys_username";

interface AuthContextValue {
  token: Accessor<string | null>;
  username: Accessor<string | null>;
  user: Accessor<User | null>;
  isAuthenticated: Accessor<boolean>;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  setUser: (user: User | null) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>();

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export const AuthProvider: ParentComponent = (props) => {
  const [token, setToken] = createSignal<string | null>(readStorage(TOKEN_KEY));
  const [username, setUsername] = createSignal<string | null>(readStorage(USERNAME_KEY));
  const [user, setUser] = createSignal<User | null>(null);

  const isAuthenticated = () => Boolean(token() && username());

  const refreshUser = async () => {
    const currentUsername = username();
    if (!currentUsername) {
      setUser(null);
      return;
    }
    try {
      const profile = await getUserByUsername(currentUsername);
      setUser(profile);
    } catch {
      // Keep session token; profile view will surface any fetch error
    }
  };

  createEffect(() => {
    if (username() && token()) {
      void refreshUser();
    } else {
      setUser(null);
    }
  });

  const signIn = async (nextUsername: string, password: string) => {
    const result = await loginWithPassword(nextUsername, password);
    writeStorage(TOKEN_KEY, result.access_token);
    writeStorage(USERNAME_KEY, nextUsername);
    setToken(result.access_token);
    setUsername(nextUsername);
    await refreshUser();
  };

  const signOut = () => {
    writeStorage(TOKEN_KEY, null);
    writeStorage(USERNAME_KEY, null);
    setToken(null);
    setUsername(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        user,
        isAuthenticated,
        signIn,
        signOut,
        setUser,
        refreshUser,
      }}
    >
      {props.children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
