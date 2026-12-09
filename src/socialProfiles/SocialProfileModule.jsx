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
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SocialProfileModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [profileList, setProfileList] = useState([]);
    const [userList, setUserList] = useState([]);
    const [networkList, setNetworkList] = useState([]);

    const [modalVisible, setModalVisible] = useState(false);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('');

    const [usuarioId, setUsuarioId] = useState('');
    const [redSocialId, setRedSocialId] = useState('');
    const [url, setUrl] = useState('');

    const [perfilEditando, setPerfilEditando] = useState(null);

    // Estados de los desplegables personalizados
    const [selectorAbierto, setSelectorAbierto] = useState('');
    const [busquedaSelector, setBusquedaSelector] = useState('');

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

    // Configuración de autorización
    const obtenerConfiguracion = useCallback(async () => {

        const token = await obtenerToken();

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };

    }, []);

    // Mostrar mensajes
    function mostrarMensaje(texto, tipo = 'error') {
        setMensaje(texto);
        setTipoMensaje(tipo);
    }

    // Consultar perfiles
    const fetchProfiles = useCallback(async () => {

        try {

            const configuracion = await obtenerConfiguracion();

            const respuesta = await axios.get(
                `${urlApi}/perfiles-sociales`,
                configuracion
            );

            const perfiles =
                respuesta.data.perfiles ||
                respuesta.data.perfilesSociales ||
                (Array.isArray(respuesta.data)
                    ? respuesta.data
                    : []);

            setProfileList(perfiles);

        } catch (error) {

            mostrarMensaje(
                error.response?.data?.error ||
                error.message ||
                'No se pudieron cargar los perfiles.'
            );

        } finally {
            setCargando(false);
        }

    }, [urlApi , obtenerConfiguracion]);

    // Consultar personas y redes sociales
    const fetchOptions = useCallback(async () => {

        try {

            const configuracion = await obtenerConfiguracion();

            const [
                respuestaUsuarios,
                respuestaRedes
            ] = await Promise.all([

                axios.get(
                    `${urlApi}/usuarios`,
                    configuracion
                ),

                axios.get(
                    `${urlApi}/redes-sociales`,
                    configuracion
                )

            ]);

            const usuarios =
                respuestaUsuarios.data.usuarios ||
                (Array.isArray(respuestaUsuarios.data)
                    ? respuestaUsuarios.data
                    : []);

            const redes =
                respuestaRedes.data.redesSociales ||
                (Array.isArray(respuestaRedes.data)
                    ? respuestaRedes.data
                    : []);

            setUserList(usuarios);
            setNetworkList(redes);

        } catch (error) {

            mostrarMensaje(
                error.response?.data?.error ||
                error.message ||
                'No se pudieron cargar las opciones.'
            );

        }

    }, [urlApi , obtenerConfiguracion]);

    // Carga inicial
    useEffect(() => {

        let cancelado = false;

        Promise.resolve().then(() => {

            if (!cancelado) {
                fetchProfiles();
                fetchOptions();
            }

        });

        return () => {
            cancelado = true;
        };

    }, [fetchProfiles, fetchOptions]);

    // Limpiar formulario
    function cancelar() {

        setUsuarioId('');
        setRedSocialId('');
        setUrl('');

        setPerfilEditando(null);
        setModalVisible(false);

        setSelectorAbierto('');
        setBusquedaSelector('');
        setGuardando(false);
    }

    // Abrir formulario de registro
    function abrirRegistro() {

        setMensaje('');
        setTipoMensaje('');

        setPerfilEditando(null);

        setUsuarioId(
            userList.length
                ? String(userList[0].id)
                : ''
        );

        setRedSocialId(
            networkList.length
                ? String(networkList[0].id)
                : ''
        );

        setUrl('');

        setSelectorAbierto('');
        setBusquedaSelector('');

        setModalVisible(true);
    }

    // Abrir formulario de edición
    function abrirEdicion(perfil) {

        setMensaje('');
        setTipoMensaje('');

        setPerfilEditando(perfil);

        setUsuarioId(String(perfil.usuario_id));
        setRedSocialId(String(perfil.red_social_id));
        setUrl(perfil.url || '');

        setSelectorAbierto('');
        setBusquedaSelector('');

        setModalVisible(true);
    }

    // Validar URL
    function validarUrl(valor) {

        try {

            const direccion = new URL(valor);

            return (
                direccion.protocol === 'http:' ||
                direccion.protocol === 'https:'
            );

        } catch {
            return false;
        }
    }

    // Abrir o cerrar desplegable
    function alternarSelector(tipo) {

        if (selectorAbierto === tipo) {

            setSelectorAbierto('');
            setBusquedaSelector('');

        } else {

            setSelectorAbierto(tipo);
            setBusquedaSelector('');

        }
    }

    // Seleccionar una opción
    function seleccionarOpcion(tipo, id) {

        if (tipo === 'persona') {
            setUsuarioId(String(id));
        } else {
            setRedSocialId(String(id));
        }

        setSelectorAbierto('');
        setBusquedaSelector('');
    }

    // Obtener nombre seleccionado
    function obtenerNombreSeleccionado(tipo) {

        if (tipo === 'persona') {

            const usuario = userList.find(
                item => String(item.id) === usuarioId
            );

            return usuario
                ? usuario.nombre
                : 'Selecciona una persona';

        }

        const red = networkList.find(
            item => String(item.id) === redSocialId
        );

        return red
            ? red.nombre
            : 'Selecciona una red social';
    }

    // Construir desplegable personalizado
    function renderSelector(tipo) {

        const esPersona = tipo === 'persona';

        const opciones = esPersona
            ? userList
            : networkList;

        const valorSeleccionado = esPersona
            ? usuarioId
            : redSocialId;

        const deshabilitado = Boolean(perfilEditando);

        const opcionesFiltradas = opciones.filter(item =>
            String(item.nombre || '')
                .toLowerCase()
                .includes(busquedaSelector.toLowerCase())
        );

        return (

            <View style={styles.selectorContenedor}>

                <Pressable
                    style={[
                        styles.selector,
                        selectorAbierto === tipo && styles.selectorActivo,
                        deshabilitado && styles.selectorDeshabilitado
                    ]}
                    onPress={() => alternarSelector(tipo)}
                    disabled={deshabilitado}
                >

                    <View style={styles.selectorTextoContenedor}>

                        <Text style={styles.selectorEtiqueta}>
                            {esPersona ? 'PERSONA' : 'RED SOCIAL'}
                        </Text>

                        <Text
                            style={[
                                styles.selectorTexto,
                                !valorSeleccionado && styles.selectorPlaceholder
                            ]}
                            numberOfLines={1}
                        >
                            {obtenerNombreSeleccionado(tipo)}
                        </Text>

                    </View>

                    <Text style={styles.flechaSelector}>
                        {selectorAbierto === tipo ? '⌃' : '⌄'}
                    </Text>

                </Pressable>

                {selectorAbierto === tipo && (

                    <View style={styles.listaDesplegable}>

                        <View style={styles.busquedaDesplegable}>

                            <Text style={styles.iconoBusqueda}>
                                ⌕
                            </Text>

                            <TextInput
                                style={styles.inputBusqueda}
                                placeholder={
                                    esPersona
                                        ? 'Buscar persona...'
                                        : 'Buscar red social...'
                                }
                                placeholderTextColor="#a58d93"
                                value={busquedaSelector}
                                onChangeText={setBusquedaSelector}
                            />

                        </View>

                        <ScrollView
                            style={styles.opcionesScroll}
                            nestedScrollEnabled
                            keyboardShouldPersistTaps="handled"
                        >

                            {opcionesFiltradas.length === 0 ? (

                                <Text style={styles.sinOpciones}>
                                    No se encontraron opciones.
                                </Text>

                            ) : (

                                opcionesFiltradas.map(item => {

                                    const seleccionado =
                                        String(item.id) === valorSeleccionado;

                                    return (

                                        <Pressable
                                            key={item.id}
                                            style={[
                                                styles.opcion,
                                                seleccionado && styles.opcionSeleccionada
                                            ]}
                                            onPress={() =>
                                                seleccionarOpcion(tipo, item.id)
                                            }
                                        >

                                            <Text
                                                style={[
                                                    styles.opcionTexto,
                                                    seleccionado && styles.opcionTextoSeleccionado
                                                ]}
                                            >
                                                {item.nombre}
                                            </Text>

                                            {seleccionado && (

                                                <Text style={styles.checkSeleccion}>
                                                    ✓
                                                </Text>

                                            )}

                                        </Pressable>

                                    );

                                })

                            )}

                        </ScrollView>

                    </View>

                )}

            </View>

        );
    }

    // Guardar perfil
    async function guardarPerfil() {

        if (guardando) {
            return;
        }

        if (!usuarioId || !redSocialId || !url.trim()) {

            mostrarMensaje(
                'Selecciona una persona, una red social e ingresa la URL.'
            );

            return;
        }

        if (!validarUrl(url.trim())) {

            mostrarMensaje(
                'Ingresa una URL válida que comience por http:// o https://.'
            );

            return;
        }

        try {

            setGuardando(true);

            setMensaje('');
            setTipoMensaje('');

            const configuracion = await obtenerConfiguracion();

            if (perfilEditando) {

                await axios.put(

                    `${urlApi}/perfiles-sociales/${perfilEditando.usuario_id}/${perfilEditando.red_social_id}`,

                    {
                        url: url.trim()
                    },

                    configuracion

                );

                cancelar();

                mostrarMensaje(
                    'Perfil social actualizado correctamente.',
                    'exito'
                );

            } else {

                await axios.post(

                    `${urlApi}/perfiles-sociales`,

                    {
                        usuario_id: Number(usuarioId),
                        red_social_id: Number(redSocialId),
                        url: url.trim()
                    },

                    configuracion

                );

                cancelar();

                mostrarMensaje(
                    'Perfil social registrado correctamente.',
                    'exito'
                );

            }

            await fetchProfiles();

        } catch (error) {

            mostrarMensaje(
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message ||
                'No se pudo guardar el perfil social.'
            );

        } finally {

            setGuardando(false);

        }
    }

    // Eliminar perfil
    async function eliminarPerfil(perfil) {

        try {

            const configuracion = await obtenerConfiguracion();

            await axios.delete(

                `${urlApi}/perfiles-sociales/${perfil.usuario_id}/${perfil.red_social_id}`,

                configuracion

            );

            mostrarMensaje(
                'Perfil social eliminado correctamente.',
                'exito'
            );

            await fetchProfiles();

        } catch (error) {

            mostrarMensaje(
                error.response?.data?.error ||
                error.message ||
                'No se pudo eliminar el perfil social.'
            );

        }
    }

    // Confirmar eliminación
    function confirmarEliminacion(perfil) {

        if (Platform.OS === 'web') {

            const confirmar = window.confirm(
                '¿Deseas eliminar este perfil social?'
            );

            if (confirmar) {
                eliminarPerfil(perfil);
            }

        } else {

            eliminarPerfil(perfil);

        }
    }

    return (

        <View style={styles.content}>

            {/* ENCABEZADO */}
            <View style={styles.titulocontent}>

                <Text style={styles.titulo}>
                    PERFILES SOCIALES
                </Text>

                <Text style={styles.subtitulo}>
                    Administra los perfiles de cada persona.
                </Text>

                <View style={styles.contador}>

                    <Text style={styles.numeroContador}>
                        {profileList.length}
                    </Text>

                </View>

            </View>

            {/* MENSAJES */}
            {mensaje !== '' && (

                <View
                    style={[
                        styles.mensajeEstado,
                        tipoMensaje === 'exito'
                            ? styles.mensajeExito
                            : styles.mensajeError
                    ]}
                >

                    <Text style={styles.textoMensaje}>
                        {mensaje}
                    </Text>

                    <Pressable
                        onPress={() => {
                            setMensaje('');
                            setTipoMensaje('');
                        }}
                    >

                        <Text style={styles.cerrarMensaje}>
                            ×
                        </Text>

                    </Pressable>

                </View>

            )}

            {/* LISTA DE PERFILES */}
            {cargando ? (

                <View style={styles.cargando}>

                    <ActivityIndicator
                        size="large"
                        color="#852d42"
                    />

                    <Text style={styles.textoCargando}>
                        Cargando perfiles sociales...
                    </Text>

                </View>

            ) : (

                <FlatList
                    data={profileList}
                    keyExtractor={(item) =>
                        `${item.usuario_id}-${item.red_social_id}`
                    }
                    contentContainerStyle={styles.lista}
                    ListEmptyComponent={

                        <View style={styles.vacio}>

                            <Text style={styles.iconoVacio}>
                                ◎
                            </Text>

                            <Text style={styles.tituloVacio}>
                                No hay perfiles registrados
                            </Text>

                            <Text style={styles.mensajeVacio}>
                                Agrega un perfil social para comenzar.
                            </Text>

                        </View>

                    }
                    renderItem={({ item }) => (

                        <View style={styles.card}>

                            <Text style={styles.label}>
                                Persona
                            </Text>

                            <Text style={styles.dato}>
                                {item.usuario || 'Sin nombre'}
                            </Text>

                            <Text style={styles.label}>
                                Red social
                            </Text>

                            <Text style={styles.dato}>
                                {item.red_social || 'Sin red social'}
                            </Text>

                            <Text style={styles.label}>
                                URL del perfil
                            </Text>

                            <Text style={styles.url}>
                                {item.url}
                            </Text>

                            <View style={styles.botonesCard}>

                                <Pressable
                                    style={styles.botonEditar}
                                    onPress={() => abrirEdicion(item)}
                                >

                                    <Text style={styles.textoBoton}>
                                        Editar
                                    </Text>

                                </Pressable>

                                <Pressable
                                    style={styles.botonEliminar}
                                    onPress={() => confirmarEliminacion(item)}
                                >

                                    <Text style={styles.textoBoton}>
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

            {/* MODAL DEL FORMULARIO */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={cancelar}
            >

                <KeyboardAvoidingView
                    style={styles.fondoModal}
                    behavior={
                        Platform.OS === 'ios'
                            ? 'padding'
                            : undefined
                    }
                >

                    <View style={styles.modalContent}>

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >

                            <View style={styles.Header}>

                                <Text style={styles.titleModal}>
                                    {perfilEditando
                                        ? 'ACTUALIZAR PERFIL'
                                        : 'REGISTRAR PERFIL'}
                                </Text>

                                <Text style={styles.subtituloModal}>
                                    Completa la información solicitada.
                                </Text>

                            </View>

                            <View style={styles.contenedorInput}>

                                {/* SELECTOR PERSONA */}
                                <Text style={styles.label}>
                                    Persona
                                </Text>

                                {renderSelector('persona')}

                                {/* SELECTOR RED SOCIAL */}
                                <Text style={styles.label}>
                                    Red social
                                </Text>

                                {renderSelector('red')}

                                {/* URL */}
                                <Text style={styles.label}>
                                    URL del perfil
                                </Text>

                                <TextInput
                                    style={styles.inputs}
                                    placeholder="https://www.instagram.com/usuario"
                                    placeholderTextColor="#a58d93"
                                    value={url}
                                    onChangeText={setUrl}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    keyboardType="url"
                                />

                                {mensaje !== '' && tipoMensaje !== 'exito' && (

                                    <Text style={styles.errorFormulario}>
                                        {mensaje}
                                    </Text>

                                )}

                            </View>

                            {/* BOTONES */}
                            <View style={styles.contenedorBotones}>

                                <Pressable
                                    style={styles.botonCancelar}
                                    onPress={cancelar}
                                    disabled={guardando}
                                >

                                    <Text style={styles.textoBoton}>
                                        Cancelar
                                    </Text>

                                </Pressable>

                                <Pressable
                                    style={[
                                        styles.botonGuardar,
                                        guardando && styles.botonDeshabilitado
                                    ]}
                                    onPress={guardarPerfil}
                                    disabled={guardando}
                                >

                                    {guardando ? (

                                        <ActivityIndicator color="#ffffff" />

                                    ) : (

                                        <Text style={styles.textoBoton}>
                                            Aceptar
                                        </Text>

                                    )}

                                </Pressable>

                            </View>

                        </ScrollView>

                    </View>

                </KeyboardAvoidingView>

            </Modal>

        </View>

    );
}

const styles = StyleSheet.create({

    content: {
        flex: 1,
        paddingHorizontal: 18,
        paddingTop: 15,
        backgroundColor: '#fff9fa'
    },

    titulocontent: {
        backgroundColor: '#852d42',
        borderRadius: 18,
        padding: 20,
        marginBottom: 15
    },

    titulo: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#ffffff'
    },

    subtitulo: {
        color: '#f8e5e9',
        marginTop: 5,
        fontSize: 13
    },

    contador: {
        position: 'absolute',
        right: 18,
        top: 20,
        width: 38,
        height: 38,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center'
    },

    numeroContador: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 16
    },

    mensajeEstado: {
        padding: 12,
        borderRadius: 10,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    mensajeExito: {
        backgroundColor: '#e0f3e5',
        borderColor: '#80bd91',
        borderWidth: 1
    },

    mensajeError: {
        backgroundColor: '#fce5e8',
        borderColor: '#d98b98',
        borderWidth: 1
    },

    textoMensaje: {
        color: '#66313c',
        flex: 1,
        fontSize: 13
    },

    cerrarMensaje: {
        color: '#852d42',
        fontSize: 23,
        fontWeight: 'bold',
        paddingHorizontal: 8
    },

    cargando: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoCargando: {
        marginTop: 10,
        color: '#852d42'
    },

    lista: {
        paddingBottom: 100,
        flexGrow: 1
    },

    vacio: {
        alignItems: 'center',
        marginTop: 65,
        padding: 20
    },

    iconoVacio: {
        fontSize: 45,
        color: '#bd8795',
        marginBottom: 10
    },

    tituloVacio: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#852d42'
    },

    mensajeVacio: {
        color: '#8d777d',
        marginTop: 7,
        textAlign: 'center'
    },

    card: {
        padding: 17,
        backgroundColor: '#ffffff',
        marginBottom: 13,
        borderRadius: 15,
        borderLeftWidth: 5,
        borderLeftColor: '#852d42',
        elevation: 2
    },

    label: {
        fontWeight: 'bold',
        color: '#852d42',
        marginTop: 10,
        marginBottom: 5
    },

    dato: {
        fontSize: 16,
        fontWeight: '600',
        color: '#42373a'
    },

    url: {
        color: '#66535a',
        marginTop: 3
    },

    botonesCard: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 15
    },

    botonEditar: {
        backgroundColor: '#777777',
        padding: 10,
        borderRadius: 9,
        width: 100,
        alignItems: 'center'
    },

    botonEliminar: {
        backgroundColor: '#b72424',
        padding: 10,
        borderRadius: 9,
        width: 100,
        alignItems: 'center'
    },

    botonAgregar: {
        position: 'absolute',
        bottom: 25,
        right: 25,
        backgroundColor: '#852d42',
        borderRadius: 50,
        width: 58,
        height: 58,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5
    },

    textoAgregar: {
        color: '#ffffff',
        fontSize: 32
    },

    fondoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15
    },

    modalContent: {
        width: '100%',
        maxWidth: 480,
        maxHeight: '90%',
        backgroundColor: '#fff9fa',
        borderRadius: 22,
        padding: 22
    },

    Header: {
        backgroundColor: '#852d42',
        padding: 20,
        borderRadius: 15,
        marginBottom: 18
    },

    titleModal: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#ffffff',
        textAlign: 'center'
    },

    subtituloModal: {
        color: '#f8e5e9',
        textAlign: 'center',
        marginTop: 5
    },

    contenedorInput: {
        backgroundColor: '#ffffff',
        padding: 18,
        borderRadius: 15
    },

    // DESPLEGABLE PERSONALIZADO
    selectorContenedor: {
        marginBottom: 12,
        zIndex: 2
    },

    selector: {
        minHeight: 65,
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 12,
        backgroundColor: '#fffafa',
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    selectorActivo: {
        borderColor: '#852d42',
        borderWidth: 1.5,
        backgroundColor: '#fff5f7'
    },

    selectorDeshabilitado: {
        backgroundColor: '#f3eeee',
        opacity: 0.7
    },

    selectorTextoContenedor: {
        flex: 1
    },

    selectorEtiqueta: {
        color: '#a17b86',
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 4,
        letterSpacing: 1
    },

    selectorTexto: {
        color: '#42373a',
        fontSize: 15,
        fontWeight: '600'
    },

    selectorPlaceholder: {
        color: '#a58d93',
        fontWeight: 'normal'
    },

    flechaSelector: {
        fontSize: 25,
        color: '#852d42',
        paddingHorizontal: 8
    },

    listaDesplegable: {
        marginTop: 7,
        borderWidth: 1,
        borderColor: '#ead5db',
        borderRadius: 12,
        backgroundColor: '#ffffff',
        overflow: 'hidden',
        elevation: 4
    },

    busquedaDesplegable: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff5f7',
        margin: 9,
        paddingHorizontal: 12,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: '#f0dce1'
    },

    iconoBusqueda: {
        color: '#852d42',
        fontSize: 22,
        marginRight: 8
    },

    inputBusqueda: {
        flex: 1,
        height: 42,
        color: '#42373a',
        outlineStyle: 'none'
    },

    opcionesScroll: {
        maxHeight: 180
    },

    opcion: {
        minHeight: 45,
        paddingHorizontal: 15,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#f5e9ec'
    },

    opcionSeleccionada: {
        backgroundColor: '#fce9ee'
    },

    opcionTexto: {
        color: '#514248',
        fontSize: 14,
        flex: 1
    },

    opcionTextoSeleccionado: {
        color: '#852d42',
        fontWeight: 'bold'
    },

    checkSeleccion: {
        color: '#852d42',
        fontSize: 18,
        fontWeight: 'bold'
    },

    sinOpciones: {
        textAlign: 'center',
        color: '#9b858c',
        padding: 18,
        fontSize: 13
    },

    inputs: {
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 10,
        padding: 13,
        marginTop: 5,
        backgroundColor: '#fffafa',
        color: '#42373a',
        height: 48
    },

    errorFormulario: {
        color: '#b72424',
        marginTop: 12,
        fontSize: 13
    },

    contenedorBotones: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 20
    },

    botonCancelar: {
        backgroundColor: '#777777',
        flex: 1,
        padding: 13,
        alignItems: 'center',
        borderRadius: 10
    },

    botonGuardar: {
        backgroundColor: '#852d42',
        flex: 1,
        padding: 13,
        alignItems: 'center',
        borderRadius: 10
    },

    botonDeshabilitado: {
        opacity: 0.6
    },

    textoBoton: {
        color: '#ffffff',
        fontWeight: 'bold'
    }

});