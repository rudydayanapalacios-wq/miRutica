import { useEffect, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthSession } from '../src/providers/AuthContext';

export default function OAuthPage() {

    const { codigo } = useLocalSearchParams();
    const { setIsSession } = AuthSession();

    const [cargando, setCargando] = useState(true);
    const procesado = useRef(false);

    const urlAuth = process.env.EXPO_PUBLIC_AUTH_URL;

    useEffect(() => {

        const intercambiarCodigo = async () => {

            if (!codigo || procesado.current) {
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

            } catch (error) {

                const mensaje =
                    error.response?.data?.error ||
                    'No fue posible completar el inicio de sesión.';

                Alert.alert(
                    'Error de autenticación',
                    mensaje,
                    [
                        {
                            text: 'Aceptar',
                            onPress: () => router.replace('/login')
                        }
                    ]
                );

            } finally {
                setCargando(false);
            }
        };

        intercambiarCodigo();

    }, [codigo]);

    return (
        <View style={styles.container}>

            <ActivityIndicator size="large" color="#800020" />

            <Text style={styles.text}>
                {cargando
                    ? 'Iniciando sesión...'
                    : 'Procesando autenticación...'}
            </Text>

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
    }

});