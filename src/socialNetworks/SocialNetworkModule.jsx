import React, { useState, useEffect, useCallback } from 'react';

import {
    StyleSheet,
    View,
    Text,
    Pressable,
    Modal,
    TextInput,
    FlatList,
    ActivityIndicator,
    KeyboardAvoidingView,
    ScrollView,
    Platform
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SocialNetworkModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [networkList, setNetworkList] = useState([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(false);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [eliminando, setEliminando] = useState(false);

    const [errorCarga, setErrorCarga] = useState('');
    const [errorFormulario, setErrorFormulario] = useState('');

    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('');

    const [redSocialId, setRedSocialId] = useState(null);
    const [redSocialSeleccionada, setRedSocialSeleccionada] = useState(null);

    const [nombre, setNombre] = useState('');
    const [busqueda, setBusqueda] = useState('');

    // Obtener token
    async function obtenerToken() {

        const session = await AsyncStorage.getItem('@session');

        if (!session) {
            throw new Error('No hay una sesión iniciada.');
        }

        const datos = JSON.parse(session);

        if (!datos.token) {
            throw new Error('No se encontró el token.');
        }

        return datos.token;
    }

    // Consultar redes sociales
    const fetchNetworks = useCallback(async () => {

        try {
            setCargando(true);
            setErrorCarga('');

            const token = await obtenerToken();

            const respuesta = await axios.get(
                `${urlApi}/redes-sociales`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNetworkList(
                Array.isArray(respuesta.data)
                    ? respuesta.data
                    : respuesta.data.redesSociales || []
            );

        } catch (error) {

            setErrorCarga(
                error.response?.data?.error ||
                error.message ||
                'No fue posible cargar las redes sociales.'
            );

        } finally {
            setCargando(false);
        }

    }, [urlApi]);

    // Cargar redes sociales al entrar
    useEffect(() => {

        let cancelado = false;

        queueMicrotask(() => {
            if (!cancelado) {
                fetchNetworks();
            }
        });

        return () => {
            cancelado = true;
        };

    }, [fetchNetworks]);

    // Mostrar mensaje
    function mostrarMensaje(texto, tipo) {
        setMensaje(texto);
        setTipoMensaje(tipo);
    }

    // Limpiar mensaje
    function cerrarMensaje() {
        setMensaje('');
        setTipoMensaje('');
    }

    // Filtrar redes sociales
    const redesFiltradas = networkList.filter((red) =>
        red.nombre?.toLowerCase().includes(busqueda.toLowerCase())
    );

    // Abrir formulario de registro
    function abrirRegistro() {

        setRedSocialId(null);
        setNombre('');
        setErrorFormulario('');

        cerrarMensaje();

        setModalVisible(true);
    }

    // Abrir formulario de edición
    function abrirEdicion(redSocial) {

        setRedSocialId(redSocial.id);
        setNombre(redSocial.nombre);
        setErrorFormulario('');

        cerrarMensaje();

        setModalVisible(true);
    }

    // Cerrar formulario
    function cancelar() {

        setRedSocialId(null);
        setNombre('');
        setErrorFormulario('');

        setModalVisible(false);
    }

    // Registrar o actualizar red social
    async function guardarRedSocial() {

        if (!nombre.trim()) {
            setErrorFormulario('El nombre de la red social es obligatorio.');
            return;
        }

        if (nombre.trim().length > 50) {
            setErrorFormulario('El nombre no puede superar los 50 caracteres.');
            return;
        }

        try {

            setGuardando(true);
            setErrorFormulario('');

            const token = await obtenerToken();

            const configuracion = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            if (redSocialId) {

                await axios.put(
                    `${urlApi}/redes-sociales/${redSocialId}`,
                    {
                        nombre: nombre.trim()
                    },
                    configuracion
                );

                mostrarMensaje(
                    'Red social actualizada correctamente.',
                    'exito'
                );

            } else {

                await axios.post(
                    `${urlApi}/redes-sociales`,
                    {
                        nombre: nombre.trim()
                    },
                    configuracion
                );

                mostrarMensaje(
                    'Red social registrada correctamente.',
                    'exito'
                );
            }

            cancelar();

            await fetchNetworks();

        } catch (error) {

            setErrorFormulario(
                error.response?.data?.error ||
                error.message ||
                'No fue posible guardar la red social.'
            );

        } finally {
            setGuardando(false);
        }
    }

    // Abrir confirmación de eliminación
    function abrirEliminar(redSocial) {

        setRedSocialSeleccionada(redSocial);
        setModalEliminar(true);

        cerrarMensaje();
    }

    // Cerrar confirmación
    function cancelarEliminar() {

        setRedSocialSeleccionada(null);
        setModalEliminar(false);
    }

    // Eliminar red social
    async function eliminarRedSocial() {

        if (!redSocialSeleccionada) {
            return;
        }

        try {

            setEliminando(true);

            const token = await obtenerToken();

            await axios.delete(
                `${urlApi}/redes-sociales/${redSocialSeleccionada.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            cancelarEliminar();

            mostrarMensaje(
                'Red social eliminada correctamente.',
                'exito'
            );

            await fetchNetworks();

        } catch (error) {

            cancelarEliminar();

            mostrarMensaje(
                error.response?.data?.error ||
                error.message ||
                'No fue posible eliminar la red social.',
                'error'
            );

        } finally {
            setEliminando(false);
        }
    }

    return (

        <View style={styles.content}>

            {/* ENCABEZADO */}

            <View style={styles.encabezado}>

                <View style={styles.encabezadoTexto}>

                    <Text style={styles.titulo}>
                        Redes sociales
                    </Text>

                    <Text style={styles.subtitulo}>
                        Administra tus redes sociales
                    </Text>

                </View>

                <View style={styles.contador}>

                    <Text style={styles.numeroContador}>
                        {networkList.length}
                    </Text>

                </View>

            </View>

            {/* MENSAJES */}

            {mensaje !== '' && (

                <View
                    style={[
                        styles.mensaje,
                        tipoMensaje === 'exito'
                            ? styles.mensajeExito
                            : styles.mensajeError
                    ]}
                >

                    <Text style={styles.textoMensaje}>
                        {mensaje}
                    </Text>

                    <Pressable onPress={cerrarMensaje}>
                        <Text style={styles.cerrarMensaje}>
                            ×
                        </Text>
                    </Pressable>

                </View>

            )}

            {/* BUSCADOR */}

            <View style={styles.contenedorBusqueda}>

                <Text style={styles.iconoBusqueda}>
                    ⌕
                </Text>

                <TextInput
                    style={styles.inputBusqueda}
                    placeholder="Buscar red social..."
                    placeholderTextColor="#999"
                    value={busqueda}
                    onChangeText={setBusqueda}
                />

                {busqueda.length > 0 && (

                    <Pressable onPress={() => setBusqueda('')}>
                        <Text style={styles.limpiarBusqueda}>
                            ×
                        </Text>
                    </Pressable>

                )}

            </View>

            <Text style={styles.resultados}>
                {redesFiltradas.length} resultados encontrados
            </Text>

            {/* LISTA */}

            {cargando ? (

                <View style={styles.estadoCarga}>

                    <ActivityIndicator
                        size="large"
                        color="#852d42"
                    />

                    <Text style={styles.textoCarga}>
                        Cargando redes sociales...
                    </Text>

                </View>

            ) : errorCarga ? (

                <View style={styles.estadoVacio}>

                    <Text style={styles.textoError}>
                        {errorCarga}
                    </Text>

                    <Pressable
                        style={styles.botonReintentar}
                        onPress={fetchNetworks}
                    >
                        <Text style={styles.textoBoton}>
                            Reintentar
                        </Text>
                    </Pressable>

                </View>

            ) : (

                <FlatList
                    data={redesFiltradas}
                    keyExtractor={(item) => item.id.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.lista}
                    ListEmptyComponent={

                        <View style={styles.estadoVacio}>

                            <Text style={styles.iconoVacio}>
                                ◎
                            </Text>

                            <Text style={styles.tituloVacio}>
                                No hay redes sociales
                            </Text>

                            <Text style={styles.textoVacio}>
                                {busqueda
                                    ? 'No encontramos redes con ese nombre.'
                                    : 'Todavía no has registrado ninguna red social.'}
                            </Text>

                        </View>

                    }
                    renderItem={({ item }) => (

                        <View style={styles.card}>

                            <View style={styles.cardContenido}>

                                <View style={styles.iconoRed}>
                                    <Text style={styles.textoIconoRed}>
                                        ◎
                                    </Text>
                                </View>

                                <View style={styles.informacionRed}>

                                    <Text style={styles.etiqueta}>
                                        RED SOCIAL
                                    </Text>

                                    <Text style={styles.nombreRed}>
                                        {item.nombre}
                                    </Text>

                                </View>

                            </View>

                            <View style={styles.botonesCard}>

                                <Pressable
                                    style={styles.botonEditar}
                                    onPress={() => abrirEdicion(item)}
                                >

                                    <Text style={styles.textoBotonEditar}>
                                        Editar
                                    </Text>

                                </Pressable>

                                <Pressable
                                    style={styles.botonEliminar}
                                    onPress={() => abrirEliminar(item)}
                                >

                                    <Text style={styles.textoBotonEliminar}>
                                        Eliminar
                                    </Text>

                                </Pressable>

                            </View>

                        </View>

                    )}
                />

            )}

            {/* BOTÓN AGREGAR */}

            <Pressable
                style={styles.botonAgregar}
                onPress={abrirRegistro}
            >

                <Text style={styles.textoAgregar}>
                    +
                </Text>

            </Pressable>

            {/* MODAL REGISTRO Y EDICIÓN */}

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={cancelar}
            >

                <KeyboardAvoidingView
                    style={styles.fondoModal}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >

                    <ScrollView
                        contentContainerStyle={styles.contenedorModal}
                        keyboardShouldPersistTaps="handled"
                    >

                        <View style={styles.modalFormulario}>

                            <View style={styles.encabezadoModal}>

                                <Text style={styles.tituloModal}>
                                    {redSocialId
                                        ? 'Actualizar red social'
                                        : 'Registrar red social'}
                                </Text>

                                <Text style={styles.subtituloModal}>
                                    {redSocialId
                                        ? 'Modifica el nombre de la red social.'
                                        : 'Agrega una nueva red social.'}
                                </Text>

                            </View>

                            <View style={styles.formulario}>

                                <Text style={styles.label}>
                                    Nombre de la red social
                                </Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Ejemplo: Instagram"
                                    placeholderTextColor="#999"
                                    value={nombre}
                                    onChangeText={(texto) => {
                                        setNombre(texto);
                                        setErrorFormulario('');
                                    }}
                                    maxLength={50}
                                    autoCapitalize="words"
                                />

                                <Text style={styles.ayuda}>
                                    Máximo 50 caracteres.
                                </Text>

                                {errorFormulario !== '' && (

                                    <Text style={styles.errorFormulario}>
                                        {errorFormulario}
                                    </Text>

                                )}

                                <View style={styles.contenedorBotonesModal}>

                                    <Pressable
                                        style={styles.botonCancelar}
                                        onPress={cancelar}
                                        disabled={guardando}
                                    >

                                        <Text style={styles.textoCancelar}>
                                            Cancelar
                                        </Text>

                                    </Pressable>

                                    <Pressable
                                        style={[
                                            styles.botonGuardar,
                                            guardando && styles.botonDeshabilitado
                                        ]}
                                        onPress={guardarRedSocial}
                                        disabled={guardando}
                                    >

                                        {guardando ? (

                                            <ActivityIndicator color="#fff" />

                                        ) : (

                                            <Text style={styles.textoGuardar}>
                                                {redSocialId ? 'Actualizar' : 'Guardar'}
                                            </Text>

                                        )}

                                    </Pressable>

                                </View>

                            </View>

                        </View>

                    </ScrollView>

                </KeyboardAvoidingView>

            </Modal>

            {/* MODAL ELIMINAR */}

            <Modal
                visible={modalEliminar}
                transparent
                animationType="fade"
                onRequestClose={cancelarEliminar}
            >

                <View style={styles.fondoModalEliminar}>

                    <View style={styles.modalEliminar}>

                        <Text style={styles.iconoEliminar}>
                            !
                        </Text>

                        <Text style={styles.tituloEliminar}>
                            ¿Eliminar red social?
                        </Text>

                        <Text style={styles.textoEliminar}>
                            ¿Estás seguro de que deseas eliminar{' '}
                            <Text style={styles.nombreEliminar}>
                                {redSocialSeleccionada?.nombre}
                            </Text>
                            ?
                        </Text>

                        <View style={styles.botonesEliminar}>

                            <Pressable
                                style={styles.botonCancelarEliminar}
                                onPress={cancelarEliminar}
                                disabled={eliminando}
                            >

                                <Text style={styles.textoCancelar}>
                                    Cancelar
                                </Text>

                            </Pressable>

                            <Pressable
                                style={styles.botonConfirmarEliminar}
                                onPress={eliminarRedSocial}
                                disabled={eliminando}
                            >

                                {eliminando ? (

                                    <ActivityIndicator color="#fff" />

                                ) : (

                                    <Text style={styles.textoGuardar}>
                                        Eliminar
                                    </Text>

                                )}

                            </Pressable>

                        </View>

                    </View>

                </View>

            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({

    content: {
        flex: 1,
        backgroundColor: '#fff9fa',
        paddingHorizontal: 18,
        paddingTop: 15
    },

    // ENCABEZADO

    encabezado: {
        backgroundColor: '#852d42',
        borderRadius: 18,
        padding: 20,
        marginBottom: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    encabezadoTexto: {
        flex: 1
    },

    titulo: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#ffffff'
    },

    subtitulo: {
        color: '#f6dce2',
        fontSize: 13,
        marginTop: 5
    },

    contador: {
        width: 48,
        height: 48,
        borderRadius: 30,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center'
    },

    numeroContador: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#852d42'
    },

    // MENSAJES

    mensaje: {
        padding: 12,
        borderRadius: 10,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    mensajeExito: {
        backgroundColor: '#e4f5e9'
    },

    mensajeError: {
        backgroundColor: '#ffe5e5'
    },

    textoMensaje: {
        flex: 1,
        fontSize: 13,
        color: '#444'
    },

    cerrarMensaje: {
        fontSize: 23,
        color: '#555',
        paddingHorizontal: 8
    },

    // BUSCADOR

    contenedorBusqueda: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48
    },

    iconoBusqueda: {
        fontSize: 25,
        color: '#852d42',
        marginRight: 8
    },

    inputBusqueda: {
        flex: 1,
        fontSize: 14,
        color: '#333',
        outlineStyle: 'none'
    },

    limpiarBusqueda: {
        fontSize: 23,
        color: '#852d42',
        paddingHorizontal: 5
    },

    resultados: {
        fontSize: 12,
        color: '#888',
        marginTop: 10,
        marginBottom: 5
    },

    // LISTA

    lista: {
        paddingBottom: 100
    },

    card: {
        backgroundColor: '#ffffff',
        borderRadius: 15,
        padding: 16,
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#f0dfe3',
        elevation: 2
    },

    cardContenido: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    iconoRed: {
        width: 48,
        height: 48,
        borderRadius: 13,
        backgroundColor: '#f9e8ed',
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoIconoRed: {
        fontSize: 27,
        color: '#852d42'
    },

    informacionRed: {
        flex: 1,
        marginLeft: 13
    },

    etiqueta: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#a56b7b',
        letterSpacing: 1
    },

    nombreRed: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#3e3034',
        marginTop: 4
    },

    botonesCard: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 16
    },

    botonEditar: {
        flex: 1,
        padding: 11,
        borderRadius: 9,
        backgroundColor: '#f5e8eb',
        alignItems: 'center'
    },

    textoBotonEditar: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 13
    },

    botonEliminar: {
        flex: 1,
        padding: 11,
        borderRadius: 9,
        backgroundColor: '#fff0f0',
        alignItems: 'center'
    },

    textoBotonEliminar: {
        color: '#b52e3e',
        fontWeight: 'bold',
        fontSize: 13
    },

    // ESTADOS

    estadoCarga: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoCarga: {
        marginTop: 12,
        color: '#852d42',
        fontSize: 13
    },

    estadoVacio: {
        alignItems: 'center',
        padding: 25,
        marginTop: 20
    },

    iconoVacio: {
        fontSize: 45,
        color: '#c58b9a'
    },

    tituloVacio: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#852d42',
        marginTop: 12
    },

    textoVacio: {
        textAlign: 'center',
        color: '#888',
        marginTop: 7,
        fontSize: 13
    },

    textoError: {
        color: '#b52e3e',
        textAlign: 'center'
    },

    botonReintentar: {
        backgroundColor: '#852d42',
        padding: 12,
        borderRadius: 9,
        marginTop: 15
    },

    textoBoton: {
        color: '#ffffff',
        fontWeight: 'bold'
    },

    // BOTÓN AGREGAR

    botonAgregar: {
        position: 'absolute',
        bottom: 25,
        right: 22,
        width: 58,
        height: 58,
        borderRadius: 30,
        backgroundColor: '#852d42',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6
    },

    textoAgregar: {
        color: '#ffffff',
        fontSize: 34,
        lineHeight: 38
    },

    // MODAL FORMULARIO

    fondoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center'
    },

    contenedorModal: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18
    },

    modalFormulario: {
        width: '100%',
        maxWidth: 480,
        backgroundColor: '#ffffff',
        borderRadius: 22,
        overflow: 'hidden',
        elevation: 8
    },

    encabezadoModal: {
        backgroundColor: '#852d42',
        padding: 22
    },

    tituloModal: {
        color: '#ffffff',
        fontSize: 20,
        fontWeight: 'bold'
    },

    subtituloModal: {
        color: '#f6dce2',
        fontSize: 13,
        marginTop: 6
    },

    formulario: {
        padding: 24
    },

    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#633440',
        marginBottom: 9
    },

    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 10,
        paddingHorizontal: 13,
        backgroundColor: '#fffafa',
        fontSize: 14,
        color: '#333'
    },

    ayuda: {
        fontSize: 11,
        color: '#999',
        marginTop: 7
    },

    errorFormulario: {
        color: '#b52e3e',
        fontSize: 12,
        marginTop: 12
    },

    contenedorBotonesModal: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 25
    },

    botonCancelar: {
        flex: 1,
        padding: 13,
        borderRadius: 10,
        backgroundColor: '#eeeeee',
        alignItems: 'center'
    },

    textoCancelar: {
        color: '#555',
        fontWeight: 'bold'
    },

    botonGuardar: {
        flex: 1,
        padding: 13,
        borderRadius: 10,
        backgroundColor: '#852d42',
        alignItems: 'center'
    },

    textoGuardar: {
        color: '#ffffff',
        fontWeight: 'bold'
    },

    botonDeshabilitado: {
        opacity: 0.6
    },

    // MODAL ELIMINAR

    fondoModalEliminar: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },

    modalEliminar: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 25,
        alignItems: 'center'
    },

    iconoEliminar: {
        width: 48,
        height: 48,
        borderRadius: 25,
        backgroundColor: '#ffe5e5',
        color: '#b52e3e',
        fontSize: 29,
        fontWeight: 'bold',
        textAlign: 'center',
        textAlignVertical: 'center',
        overflow: 'hidden'
    },

    tituloEliminar: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#852d42',
        marginTop: 15
    },

    textoEliminar: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: 10,
        lineHeight: 21
    },

    nombreEliminar: {
        fontWeight: 'bold',
        color: '#852d42'
    },

    botonesEliminar: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
        marginTop: 25
    },

    botonCancelarEliminar: {
        flex: 1,
        padding: 12,
        borderRadius: 10,
        backgroundColor: '#eeeeee',
        alignItems: 'center'
    },

    botonConfirmarEliminar: {
        flex: 1,
        padding: 12,
        borderRadius: 10,
        backgroundColor: '#b52e3e',
        alignItems: 'center'
    }

});