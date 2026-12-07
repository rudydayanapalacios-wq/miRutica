import { useState } from 'react';

import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Platform
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export default function ReportModule() {

    const urlApi = process.env.EXPO_PUBLIC_REPORTES_URL;

    const [cargando, setCargando] = useState(false);

    // Generar y descargar reporte
    async function generarReporte() {

        try {
            setCargando(true);

            // Obtener sesión
            const session = await AsyncStorage.getItem('@session');

            if (!session) {
                throw new Error('No hay una sesión iniciada.');
            }

            const datos = JSON.parse(session);

            if (!datos.token) {
                throw new Error('No se encontró el token de autenticación.');
            }

            if (Platform.OS === 'web') {
                const respuesta = await fetch(`${urlApi}/personas`, {
                    headers: {
                        Authorization: `Bearer ${datos.token}`
                    }
                });

                if (!respuesta.ok) {
                    let mensaje = 'No fue posible generar el reporte.';
                    try {
                        const error = await respuesta.json();
                        mensaje = error.error || mensaje;
                    } catch {
                        // Conserva el mensaje genérico si el servidor no envía JSON.
                    }
                    throw new Error(mensaje);
                }

                const archivo = await respuesta.blob();
                const urlArchivo = window.URL.createObjectURL(archivo);
                const enlace = document.createElement('a');
                enlace.href = urlArchivo;
                enlace.download = 'reporte_personas.pdf';
                document.body.appendChild(enlace);
                enlace.click();
                enlace.remove();
                window.setTimeout(() => window.URL.revokeObjectURL(urlArchivo), 1000);
                return;
            }

            // Descargar PDF
            if (!FileSystem.documentDirectory) {
                throw new Error('No está disponible el almacenamiento del dispositivo.');
            }

            const resultado = await FileSystem.downloadAsync(
                `${urlApi}/personas`,
                `${FileSystem.documentDirectory}reporte_personas.pdf`,
                {
                    headers: {
                        Authorization: `Bearer ${datos.token}`
                    }
                }
            );

            // Comprobar respuesta
            if (resultado.status !== 200) {
                throw new Error('No fue posible generar el reporte.');
            }

            // Comprobar disponibilidad para compartir
            const disponible = await Sharing.isAvailableAsync();

            if (!disponible) {
                Alert.alert(
                    'Reporte generado',
                    'El PDF se descargó, pero no está disponible la opción de compartir en este dispositivo.'
                );
                return;
            }

            // Compartir o guardar PDF
            await Sharing.shareAsync(resultado.uri, {
                mimeType: 'application/pdf',
                dialogTitle: 'Reporte de personas'
            });

        } catch (error) {

            console.log('Error al generar reporte:', error);

            Alert.alert(
                'Error',
                error.message || 'No fue posible generar el reporte.'
            );

        } finally {
            setCargando(false);
        }
    }

    return (
        <View style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.titulo}>
                    REPORTES
                </Text>
            </View>

            <View style={styles.card}>

                <Text style={styles.tituloReporte}>
                    Reporte de personas
                </Text>

                <Text style={styles.descripcion}>
                    Genera un documento PDF con la información
                    de las personas registradas, incluyendo sus
                    datos personales, teléfonos y perfiles sociales.
                </Text>

                {cargando ? (

                    <View style={styles.cargando}>
                        <ActivityIndicator
                            size="large"
                            color="#8b3030"
                        />

                        <Text style={styles.textoCargando}>
                            Generando reporte...
                        </Text>
                    </View>

                ) : (

                    <Pressable
                        style={styles.boton}
                        onPress={generarReporte}
                    >
                        <Text style={styles.textoBoton}>
                            Generar PDF
                        </Text>
                    </Pressable>

                )}

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff7f7'
    },

    header: {
        backgroundColor: '#8b3030',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        marginBottom: 20
    },

    titulo: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ffffff'
    },

    card: {
        backgroundColor: '#fae4e4',
        borderRadius: 15,
        padding: 20,
        borderLeftWidth: 5,
        borderLeftColor: '#952222'
    },

    tituloReporte: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#8b3030',
        marginBottom: 12
    },

    descripcion: {
        fontSize: 15,
        color: '#555555',
        lineHeight: 23,
        marginBottom: 20
    },

    boton: {
        backgroundColor: '#8b3030',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center'
    },

    textoBoton: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold'
    },

    cargando: {
        alignItems: 'center',
        padding: 15
    },

    textoCargando: {
        marginTop: 10,
        color: '#8b3030',
        fontWeight: 'bold'
    }

});