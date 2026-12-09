import { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { AuthSession } from '../../src/providers/AuthContext';

export default function MiPanel() {
    const { logout } = AuthSession();

    const [perfil, setPerfil] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    const urlAuth = process.env.EXPO_PUBLIC_AUTH_URL;

    useEffect(() => {
        let activo = true;

        const cargarPerfil = async () => {
            try {
                const sesion = await AsyncStorage.getItem('@session');

                if (!sesion) {
                    throw new Error('No se encontró una sesión iniciada.');
                }

                const { token } = JSON.parse(sesion);

                if (!token) {
                    throw new Error('No se encontró el token de autenticación.');
                }

                if (!urlAuth) {
                    throw new Error('No está configurada la URL de autenticación.');
                }

                const respuesta = await axios.get(`${urlAuth}/perfil`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (activo) {
                    setPerfil(respuesta.data.usuario);
                    setError('');
                }

            } catch (err) {
                if (activo) {
                    setError(
                        err.response?.data?.error ||
                        err.message ||
                        'No fue posible cargar los datos de la cuenta.'
                    );
                }

            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        };

        cargarPerfil();

        return () => {
            activo = false;
        };

    }, [intento, urlAuth]);

    const reintentar = () => {
        setCargando(true);
        setError('');
        setIntento((actual) => actual + 1);
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>

            <Text style={styles.title}>Mi panel</Text>

            <Text style={styles.subtitle}>
                Información de tu cuenta
            </Text>

            <View style={styles.card}>

                {cargando ? (

                    <ActivityIndicator size="large" color="#800020" />

                ) : error ? (

                    <>
                        <Text style={styles.error}>
                            {error}
                        </Text>

                        <Pressable
                            style={styles.retryButton}
                            onPress={reintentar}
                        >
                            <Text style={styles.buttonText}>
                                Reintentar
                            </Text>
                        </Pressable>
                    </>

                ) : perfil ? (

                    <>
                        <DatoCuenta
                            etiqueta="ID de cuenta"
                            valor={perfil.id}
                        />

                        <DatoCuenta
                            etiqueta="Correo electrónico"
                            valor={perfil.correo}
                        />

                        <DatoCuenta
                            etiqueta="Correo verificado"
                            valor={perfil.correo_verificado ? 'Sí' : 'No'}
                        />

                        <DatoCuenta
                            etiqueta="Estado de la cuenta"
                            valor={perfil.estado ? 'Activa' : 'Inactiva'}
                        />
                    </>

                ) : null}

            </View>

            <Pressable
                style={styles.logoutButton}
                onPress={logout}
            >
                <Text style={styles.buttonText}>
                    Cerrar sesión
                </Text>
            </Pressable>

        </ScrollView>
    );
}

function DatoCuenta({ etiqueta, valor }) {
    return (
        <View style={styles.detail}>

            <Text style={styles.label}>
                {etiqueta}
            </Text>

            <Text style={styles.value}>
                {String(valor ?? '—')}
            </Text>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: '#fff7f7'
    },

    title: {
        marginTop: 24,
        fontSize: 28,
        fontWeight: 'bold',
        color: '#800020'
    },

    subtitle: {
        marginTop: 6,
        marginBottom: 20,
        fontSize: 16,
        color: '#555555'
    },

    card: {
        minHeight: 180,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#ead1d5',
        borderRadius: 12
    },

    detail: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0e2e4'
    },

    label: {
        marginBottom: 4,
        color: '#777777',
        fontSize: 13
    },

    value: {
        color: '#333333',
        fontSize: 16,
        fontWeight: '600'
    },

    error: {
        marginBottom: 16,
        color: '#a00020',
        textAlign: 'center'
    },

    retryButton: {
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#800020',
        borderRadius: 8
    },

    logoutButton: {
        alignItems: 'center',
        marginTop: 24,
        padding: 14,
        backgroundColor: '#800020',
        borderRadius: 8
    },

    buttonText: {
        color: '#ffffff',
        fontWeight: 'bold'
    }

});