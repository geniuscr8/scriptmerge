import React from 'react';
import { useStore } from '../store/mainStore';

export const AuthProvider = ({ children }) => {
  const { user, setUser, isAuthenticated, logout, loadPreferences, savePreferences } = useStore();

  React.useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const login = (userData) => {
    setUser(userData);
    savePreferences();
  };

  const logoutUser = () => {
    logout();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout: logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => React.useContext(AuthContext);
export const AuthContext = React.createContext();
