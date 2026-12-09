import { useState, useEffect } from 'react';

import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Platform,
    ScrollView,
    Linking
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

const CLAVE_HISTORIAL = '@historial_reportes';

export default function ReportModule() {

    const urlApi = process.env.EXPO_PUBLIC_REPORTES_URL;

    const [cargando, setCargando] = useState(false);
    const [historial, setHistorial] = useState([]);

    // Mostrar mensajes
    function mostrarMensaje(titulo, mensaje) {

        if (Platform.OS === 'web') {
            window.alert(`${titulo}\n\n${mensaje}`);
        } else {
            Alert.alert(titulo, mensaje);
        }
    }

    // Cargar historial guardado
    useEffect(() => {

        async function cargarHistorial() {

            try {
                const datos = await AsyncStorage.getItem(CLAVE_HISTORIAL);

                if (datos) {
                    setHistorial(JSON.parse(datos));
                }

            } catch (error) {
                console.log('Error al cargar historial:', error);
            }
        }

        cargarHistorial();

    }, []);

    // Guardar historial
    async function guardarHistorial(nuevoHistorial) {

        await AsyncStorage.setItem(
            CLAVE_HISTORIAL,
            JSON.stringify(nuevoHistorial)
        );

        setHistorial(nuevoHistorial);
    }

    // Convertir PDF a base64 en web
    function convertirBase64(archivo) {

        return new Promise((resolve, reject) => {

            const lector = new FileReader();

            lector.onloadend = () => resolve(lector.result);
            lector.onerror = reject;

            lector.readAsDataURL(archivo);
        });
    }

    // Obtener token
    async function obtenerToken() {

        const session = await AsyncStorage.getItem('@session');

        if (!session) {
            throw new Error('No hay una sesión iniciada.');
        }

        const datos = JSON.parse(session);

        if (!datos.token) {
            throw new Error('No se encontró el token de autenticación.');
        }

        return datos.token;
    }

    // Generar reporte
    async function generarReporte() {

        try {

            setCargando(true);

            const token = await obtenerToken();

            const respuesta = await fetch(`${urlApi}/personas`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (!respuesta.ok) {

                let mensaje = 'No fue posible generar el reporte.';

                try {
                    const error = await respuesta.json();
                    mensaje = error.error || mensaje;
                } catch {
                    // Mantener mensaje general.
                }

                throw new Error(mensaje);
            }

            const archivo = await respuesta.blob();

            const fecha = new Date();

            const nombreArchivo =
                `reporte_personas_${fecha.getTime()}.pdf`;

            let ubicacionArchivo;

            // Guardar archivo según plataforma
            if (Platform.OS === 'web') {

                ubicacionArchivo = await convertirBase64(archivo);

            } else {

                if (!FileSystem.documentDirectory) {
                    throw new Error(
                        'No está disponible el almacenamiento del dispositivo.'
                    );
                }

                const resultado = await FileSystem.downloadAsync(
                    `${urlApi}/personas`,
                    `${FileSystem.documentDirectory}${nombreArchivo}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (resultado.status !== 200) {
                    throw new Error('No fue posible guardar el PDF.');
                }

                ubicacionArchivo = resultado.uri;
            }

            // Crear registro
            const nuevoReporte = {
                id: String(fecha.getTime()),
                nombre: nombreArchivo,
                fecha: fecha.toLocaleString(),
                archivo: ubicacionArchivo
            };

            // Agregar al historial
            const nuevoHistorial = [
                nuevoReporte,
                ...historial
            ];

            await guardarHistorial(nuevoHistorial);

            mostrarMensaje(
                'Reporte generado',
                'El PDF se generó y se guardó en tu historial correctamente.'
            );

        } catch (error) {

            console.log('Error al generar reporte:', error);

            mostrarMensaje(
                'Error',
                error.message || 'No fue posible generar el reporte.'
            );

        } finally {
            setCargando(false);
        }
    }

    // Visualizar reporte
    async function visualizarReporte(reporte) {

        try {

            if (Platform.OS === 'web') {

                const ventana = window.open('', '_blank');

                if (!ventana) {
                    mostrarMensaje(
                        'Ventana bloqueada',
                        'Permite las ventanas emergentes para visualizar el PDF.'
                    );
                    return;
                }

                ventana.location.href = reporte.archivo;

            } else {

                await Linking.openURL(reporte.archivo);

            }

        } catch (error) {

            console.log('Error al visualizar reporte:', error);

            mostrarMensaje(
                'Error',
                'No fue posible abrir el documento.'
            );
        }
    }

    // Descargar o compartir reporte
    async function descargarReporte(reporte) {

        try {

            if (Platform.OS === 'web') {

                const enlace = document.createElement('a');

                enlace.href = reporte.archivo;
                enlace.download = reporte.nombre;

                document.body.appendChild(enlace);

                enlace.click();

                enlace.remove();

            } else {

                const disponible = await Sharing.isAvailableAsync();

                if (!disponible) {
                    mostrarMensaje(
                        'No disponible',
                        'No se puede compartir el PDF en este dispositivo.'
                    );
                    return;
                }

                await Sharing.shareAsync(reporte.archivo, {
                    mimeType: 'application/pdf',
                    dialogTitle: 'Guardar reporte'
                });
            }

        } catch (error) {

            console.log('Error al descargar reporte:', error);

            mostrarMensaje(
                'Error',
                'No fue posible descargar el documento.'
            );
        }
    }

    // Eliminar reporte del historial
    async function eliminarReporte(id) {

        const nuevoHistorial = historial.filter(
            reporte => reporte.id !== id
        );

        try {

            if (Platform.OS !== 'web') {

                const reporte = historial.find(
                    item => item.id === id
                );

                if (reporte?.archivo) {
                    await FileSystem.deleteAsync(
                        reporte.archivo,
                        { idempotent: true }
                    );
                }
            }

            await guardarHistorial(nuevoHistorial);

        } catch (error) {

            console.log('Error al eliminar reporte:', error);

            mostrarMensaje(
                'Error',
                'No fue posible eliminar el reporte.'
            );
        }
    }

    return (

        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator={false}
        >

            {/* Encabezado */}

            <View style={styles.header}>

                <Text style={styles.titulo}>
                    REPORTES
                </Text>

                <Text style={styles.subtitulo}>
                    Genera y consulta tus documentos
                </Text>

            </View>

            {/* Tarjeta de generación */}

            <View style={styles.cardGenerar}>

                <View style={styles.iconoReporte}>
                    <Text style={styles.iconoTexto}>
                        PDF
                    </Text>
                </View>

                <Text style={styles.tituloReporte}>
                    Reporte de personas
                </Text>

                <Text style={styles.descripcion}>
                    Genera un documento PDF con la información
                    de las personas registradas, incluyendo
                    sus datos personales, teléfonos y perfiles sociales.
                </Text>

                <Pressable
                    style={[
                        styles.botonGenerar,
                        cargando && styles.botonDeshabilitado
                    ]}
                    onPress={generarReporte}
                    disabled={cargando}
                >

                    {cargando ? (

                        <View style={styles.contenidoBoton}>
                            <ActivityIndicator color="#FFFFFF" />

                            <Text style={styles.textoBoton}>
                                Generando reporte...
                            </Text>
                        </View>

                    ) : (

                        <Text style={styles.textoBoton}>
                            + Generar nuevo reporte
                        </Text>

                    )}

                </Pressable>

            </View>

            {/* Historial */}

            <View style={styles.seccionHistorial}>

                <View style={styles.encabezadoHistorial}>

                    <View>
                        <Text style={styles.tituloHistorial}>
                            Mis reportes
                        </Text>

                        <Text style={styles.descripcionHistorial}>
                            Documentos generados anteriormente
                        </Text>
                    </View>

                    <View style={styles.contador}>
                        <Text style={styles.textoContador}>
                            {historial.length}
                        </Text>
                    </View>

                </View>

                {historial.length === 0 ? (

                    <View style={styles.sinReportes}>

                        <Text style={styles.iconoVacio}>
                            PDF
                        </Text>

                        <Text style={styles.textoVacio}>
                            Todavía no tienes reportes
                        </Text>

                        <Text style={styles.detalleVacio}>
                            Cuando generes un documento,
                            aparecerá aquí.
                        </Text>

                    </View>

                ) : (

                    historial.map(reporte => (

                        <View
                            key={reporte.id}
                            style={styles.tarjetaHistorial}
                        >

                            <View style={styles.informacionReporte}>

                                <View style={styles.iconoArchivo}>
                                    <Text style={styles.textoIconoArchivo}>
                                        PDF
                                    </Text>
                                </View>

                                <View style={styles.detallesReporte}>

                                    <Text
                                        style={styles.nombreReporte}
                                        numberOfLines={1}
                                    >
                                        {reporte.nombre}
                                    </Text>

                                    <Text style={styles.fechaReporte}>
                                        {reporte.fecha}
                                    </Text>

                                </View>

                            </View>

                            <View style={styles.botonesReporte}>

                                <Pressable
                                    style={styles.botonVer}
                                    onPress={() => visualizarReporte(reporte)}
                                >
                                    <Text style={styles.textoBotonVer}>
                                        Ver PDF
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.botonDescargar}
                                    onPress={() => descargarReporte(reporte)}
                                >
                                    <Text style={styles.textoBotonDescargar}>
                                        Descargar
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.botonEliminar}
                                    onPress={() => eliminarReporte(reporte.id)}
                                >
                                    <Text style={styles.textoEliminar}>
                                        Eliminar
                                    </Text>
                                </Pressable>

                            </View>

                        </View>

                    ))

                )}

            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#fff7f7'
    },

    contenido: {
        padding: 20,
        paddingBottom: 40
    },

    header: {
        backgroundColor: '#852d42',
        borderRadius: 16,
        padding: 22,
        alignItems: 'center',
        marginBottom: 22
    },

    titulo: {
        color: '#FFFFFF',
        fontSize: 23,
        fontWeight: 'bold',
        letterSpacing: 1
    },

    subtitulo: {
        color: '#f9e4e9',
        fontSize: 13,
        marginTop: 6
    },

    cardGenerar: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 22,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#f0d4dc',
        marginBottom: 28,
        elevation: 3
    },

    iconoReporte: {
        width: 65,
        height: 65,
        borderRadius: 18,
        backgroundColor: '#f8e5ea',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15
    },

    iconoTexto: {
        color: '#852d42',
        fontSize: 19,
        fontWeight: 'bold'
    },

    tituloReporte: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#852d42',
        marginBottom: 10
    },

    descripcion: {
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 22
    },

    botonGenerar: {
        backgroundColor: '#852d42',
        padding: 16,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center'
    },

    botonDeshabilitado: {
        opacity: 0.7
    },

    contenidoBoton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },

    textoBoton: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold'
    },

    seccionHistorial: {
        marginBottom: 20
    },

    encabezadoHistorial: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16
    },

    tituloHistorial: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#852d42'
    },

    descripcionHistorial: {
        color: '#777777',
        fontSize: 12,
        marginTop: 4
    },

    contador: {
        backgroundColor: '#f2dce2',
        borderRadius: 20,
        minWidth: 35,
        height: 35,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8
    },

    textoContador: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 15
    },

    sinReportes: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 30,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#f0d4dc'
    },

    iconoVacio: {
        color: '#c58b9b',
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 12
    },

    textoVacio: {
        color: '#852d42',
        fontSize: 16,
        fontWeight: 'bold'
    },

    detalleVacio: {
        color: '#888888',
        fontSize: 13,
        textAlign: 'center',
        marginTop: 7,
        lineHeight: 20
    },

    tarjetaHistorial: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 16,
        marginBottom: 13,
        borderWidth: 1,
        borderColor: '#f0dce1',
        elevation: 2
    },

    informacionReporte: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15
    },

    iconoArchivo: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#f8e5ea',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12
    },

    textoIconoArchivo: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 14
    },

    detallesReporte: {
        flex: 1
    },

    nombreReporte: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 14
    },

    fechaReporte: {
        color: '#888888',
        fontSize: 12,
        marginTop: 5
    },

    botonesReporte: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },

    botonVer: {
        backgroundColor: '#852d42',
        paddingVertical: 10,
        paddingHorizontal: 13,
        borderRadius: 9
    },

    textoBotonVer: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 12
    },

    botonDescargar: {
        backgroundColor: '#f5e1e6',
        paddingVertical: 10,
        paddingHorizontal: 13,
        borderRadius: 9
    },

    textoBotonDescargar: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 12
    },

    botonEliminar: {
        backgroundColor: '#eeeeee',
        paddingVertical: 10,
        paddingHorizontal: 13,
        borderRadius: 9
    },

    textoEliminar: {
        color: '#666666',
        fontWeight: 'bold',
        fontSize: 12
    }

});