import { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Create a separate axios instance for auth requests to avoid interceptor interference
const authAxios = axios.create();

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load auth data from localStorage on first load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");

        if (storedUser && storedToken) {
          const parsedUser = JSON.parse(storedUser);
          
          // Set auth state immediately
          setUser(parsedUser);
          setToken(storedToken);
          setIsAuthenticated(true);
          axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
          
          // Only try to refresh token if we have a refresh token
          const refreshToken = localStorage.getItem("refresh_token");
          if (refreshToken) {
            try {
              await refreshToken();
            } catch (error) {
              console.error("Initial token refresh failed:", error);
              // Only logout if the token is actually invalid (401/403)
              if (error.response?.status === 401 || error.response?.status === 403) {
                handleLogout();
              }
            }
          }
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        handleLogout();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Setup axios interceptor for automatic token refresh
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
          config.headers.Authorization = `Bearer ${storedToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // IMPORTANT: Don't intercept login/register requests to avoid infinite loops
        if (originalRequest.url?.includes('/auth/login') || 
            originalRequest.url?.includes('/auth/register')) {
          return Promise.reject(error);
        }

        // Only retry if it's a 401 and we haven't already retried
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // Check if we have a refresh token
          const refreshTokenValue = localStorage.getItem("refresh_token");
          if (refreshTokenValue) {
            try {
              const refreshed = await refreshToken();
              if (refreshed) {
                originalRequest.headers.Authorization = `Bearer ${refreshed}`;
                return axios(originalRequest);
              }
            } catch (refreshError) {
              console.error("Token refresh failed:", refreshError);
              handleLogout();
              return Promise.reject(refreshError);
            }
          } else {
            // No refresh token, just logout
            handleLogout();
            return Promise.reject(error);
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  const refreshToken = async () => {
    try {
      const refreshTokenValue = localStorage.getItem("refresh_token");
      if (!refreshTokenValue) {
        throw new Error("No refresh token available");
      }

      const response = await axios.post("http://127.0.0.1:8000/api/v1/auth/refresh", {
        refresh_token: refreshTokenValue
      });
      
      const { access_token, refresh_token: newRefreshToken, user: updatedUser } = response.data;
      console.log(response.data);
      setToken(access_token);
      setUser(updatedUser);
      setIsAuthenticated(true);
      
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      localStorage.setItem("refresh_token", access_token);
      
      // Update refresh token if provided
      // if (newRefreshToken) {
      //   localStorage.setItem("refresh_token", access_token);
      // }
      
      axios.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
      
      return access_token;
    } catch (error) {
      console.error("Token refresh failed:", error);
      throw error;
    }
  };

  // Auto-refresh token every 50 minutes (before it expires)
  useEffect(() => {
    if (isAuthenticated && token) {
      const refreshInterval = setInterval(async () => {
        const refreshTokenValue = localStorage.getItem("refresh_token");
        if (refreshTokenValue) {
          try {
            await refreshToken();
            console.log("Token refreshed successfully");
          } catch (error) {
            console.error("Scheduled token refresh failed:", error);
            // Only logout if it's an authentication error
            if (error.response?.status === 401 || error.response?.status === 403) {
              handleLogout();
            }
          }
        }
      }, 50 * 60 * 1000); // 50 minutes

      return () => clearInterval(refreshInterval);
    }
  }, [isAuthenticated, token]);

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("refresh_token");
    delete axios.defaults.headers.common["Authorization"];
    navigate("/");
  };

  const login = async (credentials) => {
    try {
      // Use the separate authAxios instance that doesn't have interceptors
      const response = await authAxios.post("http://127.0.0.1:8000/api/v1/auth/login", credentials);
      const { access_token, refresh_token, user } = response.data;
      
      setToken(access_token);
      setUser(user);
      setIsAuthenticated(true);
      
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(user));
      
      if (refresh_token) {
        localStorage.setItem("refresh_token", refresh_token);
      }
      
      axios.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
      
      return { 
        success: true,
        user
      };
    } catch (error) {
      // Enhanced error handling
      if (error.response) {
        return {
          success: false,
          error: error.response.data?.error || error.response.data?.message || "Login failed",
          status: error.response.status,
          data: error.response.data
        };
      }
      return {
        success: false,
        error: "Network error. Please check your connection."
      };
    }
  };

  const register = async (userData) => {
    try {
      // Use the separate authAxios instance that doesn't have interceptors
      const response = await authAxios.post("http://127.0.0.1:8000/api/v1/auth/register", userData);
      const { access_token, refresh_token, user } = response.data;
      console.log(response.data);
      setToken(access_token);
      setUser(user);
      setIsAuthenticated(true);
      
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(user));
      
      // Store refresh token if provided
      if (refresh_token) {
        localStorage.setItem("refresh_token", refresh_token);
      }
      
      axios.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
      
      //navigate(`/email/verify/${user.id}/${hash}`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || "Registration failed"
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post("http://127.0.0.1:8000/api/v1/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      handleLogout();
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const checkRole = (roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const value = {
    isAuthenticated,
    user,
    token,
    loading,
    login,
    logout,
    register,
    updateUser,
    checkRole,
    refreshToken,
    isAdmin: () => checkRole(["admin"]),
    isModerator: () => checkRole(["moderator"]),
    isUser: () => checkRole(["user"])
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};