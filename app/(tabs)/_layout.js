import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#800020',
                tabBarInactiveTintColor: '#888888',
                tabBarStyle: {
                    backgroundColor: '#ffffff',
                    height: 65,
                    paddingBottom: 8,
                    paddingTop: 5
                },
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: 'bold'
                }
            }}
        >

            <Tabs.Screen
                name="usuarios"
                options={{
                    title: 'Usuarios',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="people-outline"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="telefonos"
                options={{
                    title: 'Teléfonos',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="call-outline"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="redes-sociales"
                options={{
                    title: 'Redes',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="share-social-outline"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="perfiles-sociales"
                options={{
                    title: 'Perfiles',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="person-circle-outline"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="reportes"
                options={{
                    title: 'Reportes',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="document-text-outline"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="panel"
                options={{
                    title: 'Mi panel',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="person-circle-outline"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            {/* Ocultar pantallas antiguas */}

            <Tabs.Screen
                name="paises"
                options={{
                    href: null
                }}
            />

            <Tabs.Screen
                name="productos"
                options={{
                    href: null
                }}
            />

            <Tabs.Screen
                name="categorias"
                options={{
                    href: null
                }}
            />

        </Tabs>
    );
}