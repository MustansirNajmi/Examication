import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // ---------- INIT CHECK ----------
    useEffect(() => {
        const initAuth = async () => {
            try {
                const token = localStorage.getItem('token');
                const savedUser = localStorage.getItem('user');

                if (!token || !savedUser) {
                    setLoading(false);
                    return;
                }

                // optional but STRONGLY recommended:
                // verify token with backend
// await api.get('/auth/me');

                setUser(JSON.parse(savedUser));
            } catch {
                // token invalid → purge
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, []);

    // ---------- LOGIN ----------
    const login = async (email, password) => {
        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const response = await api.post('/auth/login', formData);

            const { access_token } = response.data;

            localStorage.setItem('token', access_token);

            const userData = {
            email,
            role: "writer"   // adjust if needed
            };
            
            localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);

            return userData;

        } catch (err) {
            throw new Error(
                err.response?.data?.detail || 'Login failed'
            );
        }
    };

    // ---------- LOGOUT ----------
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = {
        user,
        role: user?.role,   // expose role directly
        login,
        logout,
        loading,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
