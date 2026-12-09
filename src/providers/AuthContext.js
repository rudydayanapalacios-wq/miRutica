import { createContext, useEffect, useContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [isSession, setIsSession] = useState(null);

    // Comprobar si existe una sesión guardada
    const isLoginUser = async () => {
        try {
            const session = await AsyncStorage.getItem('@session');

            if (session) {
                const datos = JSON.parse(session);
                setIsSession(!!datos.token);
            } else {
                setIsSession(false);
            }
        } catch (error) {
            console.log('Error al comprobar la sesión:', error);
            setIsSession(false);
        }
    };

    // Cerrar sesión
    const logout = async () => {
        await AsyncStorage.removeItem('@session');
        setIsSession(false);
    };

    useEffect(() => {
        void Promise.resolve().then(isLoginUser);
    }, []);

    return (
        <AuthContext.Provider
            value={{ isSession, setIsSession, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const AuthSession = () => useContext(AuthContext);