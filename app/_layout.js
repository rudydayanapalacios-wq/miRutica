import { Stack } from 'expo-router';
import { AuthProvider, AuthSession } from '../src/providers/AuthContext';

function RootUserLayout() {
    const { isSession } = AuthSession();

    // Esperar a comprobar si existe una sesión
    if (isSession === null) {
        return null;
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>

            <Stack.Screen name="oauth" />

            <Stack.Protected
                guard={isSession}
                redirectTo="/login"
            >
                <Stack.Screen name="(tabs)" />
            </Stack.Protected>

            <Stack.Protected
                guard={!isSession}
                redirectTo="/(tabs)/usuarios"
            >
                <Stack.Screen name="login" />
            </Stack.Protected>

        </Stack>
    );
}

export default function Layout() {
    return (
        <AuthProvider>
            <RootUserLayout />
        </AuthProvider>
    );
}