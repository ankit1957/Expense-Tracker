
import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accountBlocked, setAccountBlocked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        localStorage.removeItem('user');
      }
    }

    setLoading(false);
  }, []);

  // Listen for blocked-account events from Axios
  useEffect(() => {
    const handleAccountBlocked = () => {
      setAccountBlocked(true);
    };

    window.addEventListener(
      'accountBlocked',
      handleAccountBlocked
    );

    return () => {
      window.removeEventListener(
        'accountBlocked',
        handleAccountBlocked
      );
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);

    localStorage.setItem('token', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);

    const loggedUser = {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    };

    setAccountBlocked(false);
    setUser(loggedUser);
    localStorage.setItem('user', JSON.stringify(loggedUser));
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');

    setUser(null);
    setAccountBlocked(false);
  };

  const handleBlockedLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}

      {accountBlocked && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

          <div className="w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl p-7">

            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            </div>

            <h2 className="text-2xl font-black text-foreground">
              Account Blocked
            </h2>

            <p className="text-muted mt-3 leading-relaxed">
              Your account has been blocked by the administrator.
              You can no longer access your account.
            </p>

            <button
              onClick={handleBlockedLogout}
              className="w-full mt-7 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition"
            >
              OK
            </button>

          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
