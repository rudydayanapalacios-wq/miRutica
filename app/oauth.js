import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthSession } from '../src/providers/AuthContext';
import * as WebBrowser from 'expo-web-browser';

const resultadoAuthSession = Platform.OS === 'web'
    ? WebBrowser.maybeCompleteAuthSession()
    : null;
const esVentanaEmergenteOAuth = resultadoAuthSession?.type === 'success';

export default function OAuthPage() {

    const { codigo } = useLocalSearchParams();
    const { setIsSession } = AuthSession();

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const procesado = useRef(false);

    const urlAuth = process.env.EXPO_PUBLIC_AUTH_URL;

    useEffect(() => {

        const intercambiarCodigo = async () => {

            if (esVentanaEmergenteOAuth) {
                return;
            }

            if (typeof codigo !== 'string') {
                setError('No se recibió un código de autenticación válido.');
                setCargando(false);
                return;
            }

            if (!urlAuth) {
                setError('No está configurada la URL del servicio de autenticación.');
                setCargando(false);
                return;
            }

            if (procesado.current) {
                return;
            }

            procesado.current = true;

            try {

                const respuesta = await axios.post(
                    `${urlAuth}/oauth/token`,
                    {
                        codigo
                    }
                );

                const { token, usuario } = respuesta.data;

            await AsyncStorage.setItem(
                '@session',
                JSON.stringify({ token, usuario })
            );

            setIsSession(true);

            // Entrar directamente a la aplicación
            router.replace('/(tabs)/usuarios');

            } catch (error) {
                setError(
                    error.response?.data?.error ||
                    error.message ||
                    'No fue posible completar el inicio de sesión.'
                );
            } finally {
                setCargando(false);
            }
        };

        intercambiarCodigo();

    }, [codigo, setIsSession, urlAuth]);

    return (
        <View style={styles.container}>
            {cargando ? (
                <>
                    <ActivityIndicator size="large" color="#800020" />
                    <Text style={styles.text}>Verificando autenticación...</Text>
                </>
            ) : error ? (
                <>
                    <Text style={styles.error}>{error}</Text>
                    <Pressable
                        style={styles.button}
                        onPress={() => router.replace('/login')}
                    >
                        <Text style={styles.buttonText}>Volver al inicio de sesión</Text>
                    </Pressable>
                </>
            ) : (
                <Text style={styles.text}>Autenticación completada.</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff7f7'
    },

    text: {
        marginTop: 15,
        color: '#800020',
        fontSize: 16
    },
    error: {
        marginBottom: 16,
        color: '#a00020',
        fontSize: 16,
        textAlign: 'center'
    },
    button: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#800020',
        borderRadius: 8
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: 'bold'
    }
});