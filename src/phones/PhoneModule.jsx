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
    Platform,
    KeyboardAvoidingView,
    ScrollView
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PhoneModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [telefonos, setTelefonos] = useState([]);
    const [usuarios, setUsuarios] = useState([]);

    const [busqueda, setBusqueda] = useState('');

    const [modalVisible, setModalVisible] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(false);

    const [telefonoEliminar, setTelefonoEliminar] = useState(null);
    const [telefonoEditando, setTelefonoEditando] = useState(null);

    const [usuarioId, setUsuarioId] = useState('');
    const [numero, setNumero] = useState('');
    const [tipo, setTipo] = useState('Celular');

    const [mostrarUsuarios, setMostrarUsuarios] = useState(false);

    const [cargando, setCargando] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const [mensaje, setMensaje] = useState({
        tipo: '',
        texto: ''
    });

    const tiposTelefono = [
        'Celular',
        'Fijo',
        'Trabajo',
        'Otro'
    ];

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

    // Mostrar mensajes
    function mostrarMensaje(tipo, texto) {
        setMensaje({ tipo, texto });
    }

    // Consultar teléfonos
    const fetchPhones = useCallback(async () => {

        try {

            setCargando(true);

            const token = await obtenerToken();

            const respuesta = await axios.get(
                `${urlApi}/telefonos`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTelefonos(respuesta.data.telefonos || []);

        } catch (error) {

            mostrarMensaje(
                'error',
                error.response?.data?.error ||
                error.message ||
                'No fue posible cargar los teléfonos.'
            );

        } finally {

            setCargando(false);

        }

    }, [urlApi]);

    // Consultar usuarios
    const fetchUsers = useCallback(async () => {

        try {

            const token = await obtenerToken();

            const respuesta = await axios.get(
                `${urlApi}/usuarios`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsuarios(respuesta.data.usuarios || []);

        } catch (error) {

            mostrarMensaje(
                'error',
                error.response?.data?.error ||
                error.message ||
                'No fue posible cargar los usuarios.'
            );

        }

    }, [urlApi]);

    // Cargar información inicial
    useEffect(() => {

        let cancelado = false;

        queueMicrotask(() => {

            if (!cancelado) {
                fetchPhones();
                fetchUsers();
            }

        });

        return () => {
            cancelado = true;
        };

    }, [fetchPhones, fetchUsers]);

    // Limpiar formulario
    function cancelar() {

        setUsuarioId('');
        setNumero('');
        setTipo('Celular');

        setTelefonoEditando(null);
        setMostrarUsuarios(false);

        setModalVisible(false);
    }

    // Abrir formulario para registrar
    function abrirRegistro() {

        cancelar();

        setMensaje({
            tipo: '',
            texto: ''
        });

        setModalVisible(true);
    }

    // Abrir formulario para editar
    function editarTelefono(telefono) {

        setTelefonoEditando(telefono);

        setUsuarioId(String(telefono.usuario_id));
        setNumero(String(telefono.numero || ''));
        setTipo(telefono.tipo || 'Celular');

        setMostrarUsuarios(false);

        setMensaje({
            tipo: '',
            texto: ''
        });

        setModalVisible(true);
    }

    // Registrar o actualizar teléfono
    async function savePhone() {

        setMensaje({
            tipo: '',
            texto: ''
        });

        if (!telefonoEditando && !usuarioId) {

            mostrarMensaje(
                'error',
                'Debes seleccionar un usuario.'
            );

            return;
        }

        if (!numero.trim()) {

            mostrarMensaje(
                'error',
                'Debes ingresar un número de teléfono.'
            );

            return;
        }

        if (!/^\d+$/.test(numero.trim())) {

            mostrarMensaje(
                'error',
                'El número solamente debe contener dígitos.'
            );

            return;
        }

        try {

            setGuardando(true);

            const token = await obtenerToken();

            const datosTelefono = {
                usuario_id: Number(usuarioId),
                numero: numero.trim(),
                tipo
            };

            if (telefonoEditando) {

                // Actualizar teléfono
                await axios.put(
                    `${urlApi}/telefonos/${telefonoEditando.id}`,
                    {
                        numero: datosTelefono.numero,
                        tipo: datosTelefono.tipo
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                cancelar();

                mostrarMensaje(
                    'exito',
                    '¡El teléfono se actualizó correctamente!'
                );

            } else {

                // Registrar teléfono
                await axios.post(
                    `${urlApi}/telefonos`,
                    datosTelefono,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                cancelar();

                mostrarMensaje(
                    'exito',
                    '¡El teléfono se registró correctamente!'
                );

            }

            await fetchPhones();

        } catch (error) {

            mostrarMensaje(
                'error',
                error.response?.data?.error ||
                'No fue posible guardar el teléfono.'
            );

        } finally {

            setGuardando(false);

        }
    }

    // Abrir confirmación de eliminación
    function confirmarEliminar(telefono) {

        setTelefonoEliminar(telefono);
        setModalEliminar(true);
    }

    // Eliminar teléfono
    async function deletePhone() {

        if (!telefonoEliminar) return;

        try {

            const token = await obtenerToken();

            await axios.delete(
                `${urlApi}/telefonos/${telefonoEliminar.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setModalEliminar(false);
            setTelefonoEliminar(null);

            mostrarMensaje(
                'exito',
                'El teléfono se eliminó correctamente.'
            );

            await fetchPhones();

        } catch (error) {

            setModalEliminar(false);

            mostrarMensaje(
                'error',
                error.response?.data?.error ||
                'No fue posible eliminar el teléfono.'
            );

        }
    }

    // Buscar teléfonos
    const telefonosFiltrados = telefonos.filter((telefono) => {

        const texto = busqueda.toLowerCase().trim();

        if (!texto) return true;

        return (
            telefono.usuario?.toLowerCase().includes(texto) ||
            String(telefono.numero || '').includes(texto) ||
            telefono.tipo?.toLowerCase().includes(texto)
        );

    });

    // Buscar usuario seleccionado
    const usuarioSeleccionado = usuarios.find(
        (usuario) => String(usuario.id) === String(usuarioId)
    );

    return (

        <View style={styles.content}>

            {/* ENCABEZADO */}

            <View style={styles.encabezado}>

                <View>
                    <Text style={styles.titulo}>
                        Mis teléfonos
                    </Text>

                    <Text style={styles.subtitulo}>
                        Administra los números de tus personas registradas
                    </Text>
                </View>

                <Text style={styles.contador}>
                    {telefonos.length}
                </Text>

            </View>

            {/* MENSAJES */}

            {mensaje.texto !== '' && (

                <View
                    style={[
                        styles.mensaje,
                        mensaje.tipo === 'error'
                            ? styles.mensajeError
                            : styles.mensajeExito
                    ]}
                >

                    <Text style={styles.textoMensaje}>
                        {mensaje.tipo === 'error' ? '⚠ ' : '✓ '}
                        {mensaje.texto}
                    </Text>

                    <Pressable
                        onPress={() => setMensaje({
                            tipo: '',
                            texto: ''
                        })}
                    >
                        <Text style={styles.cerrarMensaje}>
                            ×
                        </Text>
                    </Pressable>

                </View>

            )}

            {/* BUSCADOR */}

            <View style={styles.buscadorContainer}>

                <Text style={styles.etiquetaBuscador}>
                    Buscar teléfonos
                </Text>

                <View style={styles.buscadorCaja}>

                    <Text style={styles.iconoBuscar}>
                        ⌕
                    </Text>

                    <TextInput
                        style={styles.buscador}
                        placeholder="Usuario, número o tipo..."
                        placeholderTextColor="#999"
                        value={busqueda}
                        onChangeText={setBusqueda}
                    />

                    {busqueda !== '' && (

                        <Pressable onPress={() => setBusqueda('')}>
                            <Text style={styles.limpiarBusqueda}>
                                ×
                            </Text>
                        </Pressable>

                    )}

                </View>

                <Text style={styles.resultados}>
                    {telefonosFiltrados.length} resultado(s)
                </Text>

            </View>

            {/* LISTADO */}

            {cargando ? (

                <View style={styles.cargando}>

                    <ActivityIndicator
                        size="large"
                        color="#852d42"
                    />

                    <Text style={styles.textoCargando}>
                        Cargando teléfonos...
                    </Text>

                </View>

            ) : (

                <FlatList
                    data={telefonosFiltrados}
                    keyExtractor={(item) => item.id.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.lista}
                    ListEmptyComponent={

                        <View style={styles.vacio}>

                            <Text style={styles.iconoVacio}>
                                ☎
                            </Text>

                            <Text style={styles.tituloVacio}>
                                {telefonos.length === 0
                                    ? 'Todavía no hay teléfonos'
                                    : 'No encontramos resultados'}
                            </Text>

                            <Text style={styles.textoVacio}>
                                {telefonos.length === 0
                                    ? 'Utiliza el botón de abajo para registrar el primer teléfono.'
                                    : 'Prueba con otro usuario, número o tipo de teléfono.'}
                            </Text>

                        </View>

                    }
                    renderItem={({ item }) => (

                        <View style={styles.tarjeta}>

                            <View style={styles.informacionTelefono}>

                                <View style={styles.iconoTelefono}>
                                    <Text style={styles.iconoTelefonoTexto}>
                                        ☎
                                    </Text>
                                </View>

                                <View style={styles.datosTelefono}>

                                    <Text style={styles.nombreUsuario}>
                                        {item.usuario || 'Usuario'}
                                    </Text>

                                    <Text style={styles.numeroTelefono}>
                                        {item.numero}
                                    </Text>

                                    <View style={styles.etiquetaTipo}>

                                        <Text style={styles.textoTipoEtiqueta}>
                                            {item.tipo}
                                        </Text>

                                    </View>

                                </View>

                            </View>

                            <View style={styles.botonesTarjeta}>

                                <Pressable
                                    style={styles.botonEditar}
                                    onPress={() => editarTelefono(item)}
                                >

                                    <Text style={styles.textoEditar}>
                                        ✎ Editar teléfono
                                    </Text>

                                </Pressable>

                                <Pressable
                                    style={styles.botonEliminar}
                                    onPress={() => confirmarEliminar(item)}
                                >

                                    <Text style={styles.textoEliminar}>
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

                <Text style={styles.iconoAgregar}>
                    +
                </Text>

                <Text style={styles.textoAgregar}>
                    Agregar teléfono
                </Text>

            </Pressable>

            {/* MODAL REGISTRO Y EDICIÓN */}

            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={cancelar}
            >

                <KeyboardAvoidingView
                    style={styles.fondoModal}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >

                    <View style={styles.modal}>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >

                            <View style={styles.encabezadoModal}>

                                <Text style={styles.tituloModal}>
                                    {telefonoEditando
                                        ? 'Editar teléfono'
                                        : 'Registrar teléfono'}
                                </Text>

                                <Text style={styles.subtituloModal}>
                                    Completa los siguientes datos.
                                </Text>

                            </View>

                            {/* USUARIO */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Persona *
                                </Text>

                                <Pressable
                                    style={[
                                        styles.selectorUsuario,
                                        telefonoEditando && styles.selectorDeshabilitado
                                    ]}
                                    onPress={() => {
                                        if (!telefonoEditando) {
                                            setMostrarUsuarios(!mostrarUsuarios);
                                        }
                                    }}
                                    disabled={!!telefonoEditando}
                                >

                                    <Text
                                        style={[
                                            styles.textoSelector,
                                            !usuarioSeleccionado && styles.placeholder
                                        ]}
                                    >
                                        {usuarioSeleccionado
                                            ? usuarioSeleccionado.nombre
                                            : 'Seleccionar persona'}
                                    </Text>

                                    <Text style={styles.flecha}>
                                        {mostrarUsuarios ? '▲' : '▼'}
                                    </Text>

                                </Pressable>

                                {mostrarUsuarios && !telefonoEditando && (

                                    <View style={styles.listaUsuarios}>

                                        <ScrollView
                                            nestedScrollEnabled={true}
                                            keyboardShouldPersistTaps="handled"
                                        >

                                            {usuarios.length > 0 ? (

                                                usuarios.map((usuario) => (

                                                    <Pressable
                                                        key={usuario.id}
                                                        style={[
                                                            styles.opcionUsuario,
                                                            String(usuario.id) === String(usuarioId) &&
                                                                styles.opcionUsuarioActiva
                                                        ]}
                                                        onPress={() => {
                                                            setUsuarioId(String(usuario.id));
                                                            setMostrarUsuarios(false);
                                                        }}
                                                    >

                                                        <Text
                                                            style={[
                                                                styles.textoOpcionUsuario,
                                                                String(usuario.id) === String(usuarioId) &&
                                                                    styles.textoOpcionActivo
                                                            ]}
                                                        >
                                                            {usuario.nombre}
                                                        </Text>

                                                    </Pressable>

                                                ))

                                            ) : (

                                                <Text style={styles.sinUsuarios}>
                                                    No hay personas registradas.
                                                </Text>

                                            )}

                                        </ScrollView>

                                    </View>

                                )}

                                {telefonoEditando && (

                                    <Text style={styles.ayuda}>
                                        La persona asociada no se puede cambiar al editar.
                                    </Text>

                                )}

                            </View>

                            {/* NÚMERO */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Número de teléfono *
                                </Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Ej. 3001234567"
                                    placeholderTextColor="#999"
                                    value={numero}
                                    onChangeText={(texto) => {
                                        setNumero(
                                            texto.replace(/[^0-9]/g, '').slice(0, 15)
                                        );
                                    }}
                                    keyboardType="number-pad"
                                    maxLength={15}
                                />

                                <Text style={styles.ayuda}>
                                    Ingresa únicamente números.
                                </Text>

                            </View>

                            {/* TIPO */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Tipo de teléfono *
                                </Text>

                                <View style={styles.contenedorTipos}>

                                    {tiposTelefono.map((tipoTelefono) => (

                                        <Pressable
                                            key={tipoTelefono}
                                            style={[
                                                styles.botonTipo,
                                                tipo === tipoTelefono &&
                                                    styles.botonTipoActivo
                                            ]}
                                            onPress={() => setTipo(tipoTelefono)}
                                        >

                                            <Text
                                                style={[
                                                    styles.textoTipo,
                                                    tipo === tipoTelefono &&
                                                        styles.textoTipoActivo
                                                ]}
                                            >
                                                {tipoTelefono}
                                            </Text>

                                        </Pressable>

                                    ))}

                                </View>

                            </View>

                            {/* BOTONES */}

                            <View style={styles.botones}>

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
                                    onPress={savePhone}
                                    disabled={guardando}
                                >

                                    {guardando ? (

                                        <ActivityIndicator color="#fff" />

                                    ) : (

                                        <Text style={styles.textoGuardar}>
                                            {telefonoEditando
                                                ? 'Guardar cambios'
                                                : 'Guardar'}
                                        </Text>

                                    )}

                                </Pressable>

                            </View>

                        </ScrollView>

                    </View>

                </KeyboardAvoidingView>

            </Modal>

            {/* MODAL CONFIRMAR ELIMINACIÓN */}

            <Modal
                visible={modalEliminar}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModalEliminar(false)}
            >

                <View style={styles.fondoModal}>

                    <View style={styles.modalConfirmacion}>

                        <Text style={styles.tituloConfirmacion}>
                            ¿Eliminar teléfono?
                        </Text>

                        <Text style={styles.textoConfirmacion}>
                            ¿Estás seguro de que deseas eliminar el número
                            {' '}{telefonoEliminar?.numero}?
                        </Text>

                        <View style={styles.botones}>

                            <Pressable
                                style={styles.botonCancelar}
                                onPress={() => {
                                    setModalEliminar(false);
                                    setTelefonoEliminar(null);
                                }}
                            >

                                <Text style={styles.textoCancelar}>
                                    Cancelar
                                </Text>

                            </Pressable>

                            <Pressable
                                style={styles.botonEliminarConfirmar}
                                onPress={deletePhone}
                            >

                                <Text style={styles.textoGuardar}>
                                    Eliminar
                                </Text>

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
        paddingTop: 15,
        paddingBottom: 90
    },

    encabezado: {
        backgroundColor: '#852d42',
        borderRadius: 18,
        padding: 20,
        marginBottom: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    titulo: {
        color: '#ffffff',
        fontSize: 23,
        fontWeight: 'bold'
    },

    subtitulo: {
        color: '#f5dce2',
        fontSize: 13,
        marginTop: 5,
        maxWidth: 240
    },

    contador: {
        backgroundColor: '#ffffff',
        color: '#852d42',
        fontSize: 20,
        fontWeight: 'bold',
        width: 43,
        height: 43,
        textAlign: 'center',
        textAlignVertical: 'center',
        borderRadius: 25,
        overflow: 'hidden'
    },

    buscadorContainer: {
        marginBottom: 15
    },

    etiquetaBuscador: {
        color: '#49343b',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 8
    },

    buscadorCaja: {
        height: 48,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 12,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center'
    },

    iconoBuscar: {
        fontSize: 25,
        color: '#852d42',
        marginRight: 9
    },

    buscador: {
        flex: 1,
        height: 45,
        color: '#49343b',
        fontSize: 14,
        outlineStyle: 'none'
    },

    limpiarBusqueda: {
        color: '#852d42',
        fontSize: 25,
        paddingHorizontal: 5
    },

    resultados: {
        fontSize: 12,
        color: '#999',
        marginTop: 7
    },

    lista: {
        paddingBottom: 20
    },

    tarjeta: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#f0dfe3',
        elevation: 2
    },

    informacionTelefono: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    iconoTelefono: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#f5e5e9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 13
    },

    iconoTelefonoTexto: {
        fontSize: 23,
        color: '#852d42'
    },

    datosTelefono: {
        flex: 1
    },

    nombreUsuario: {
        color: '#49343b',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5
    },

    numeroTelefono: {
        color: '#6b535a',
        fontSize: 15,
        marginBottom: 8
    },

    etiquetaTipo: {
        backgroundColor: '#f5e5e9',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8,
        alignSelf: 'flex-start'
    },

    textoTipoEtiqueta: {
        color: '#852d42',
        fontSize: 12,
        fontWeight: 'bold'
    },

    botonesTarjeta: {
        flexDirection: 'row',
        gap: 9,
        marginTop: 15
    },

    botonEditar: {
        flex: 1,
        backgroundColor: '#f0e2e6',
        borderRadius: 10,
        padding: 11,
        alignItems: 'center'
    },

    textoEditar: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 13
    },

    botonEliminar: {
        flex: 1,
        backgroundColor: '#fdeaea',
        borderRadius: 10,
        padding: 11,
        alignItems: 'center'
    },

    textoEliminar: {
        color: '#b72424',
        fontWeight: 'bold',
        fontSize: 13
    },

    vacio: {
        backgroundColor: '#ffffff',
        padding: 30,
        borderRadius: 18,
        alignItems: 'center',
        marginTop: 20
    },

    iconoVacio: {
        fontSize: 45,
        color: '#852d42',
        marginBottom: 10
    },

    tituloVacio: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#49343b'
    },

    textoVacio: {
        textAlign: 'center',
        color: '#888',
        marginTop: 8,
        lineHeight: 21
    },

    botonAgregar: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        left: 20,
        backgroundColor: '#852d42',
        borderRadius: 14,
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4
    },

    iconoAgregar: {
        color: '#ffffff',
        fontSize: 25,
        marginRight: 10
    },

    textoAgregar: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 16
    },

    fondoModal: {
        flex: 1,
        backgroundColor: 'rgba(30, 10, 15, 0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 18
    },

    modal: {
        width: '100%',
        maxWidth: 480,
        maxHeight: '90%',
        backgroundColor: '#ffffff',
        borderRadius: 22,
        padding: 24
    },

    encabezadoModal: {
        marginBottom: 25
    },

    tituloModal: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#852d42'
    },

    subtituloModal: {
        color: '#888',
        marginTop: 6,
        fontSize: 14
    },

    campo: {
        marginBottom: 20
    },

    etiqueta: {
        color: '#49343b',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 9
    },

    selectorUsuario: {
        height: 48,
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 10,
        paddingHorizontal: 13,
        backgroundColor: '#fffafa',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    selectorDeshabilitado: {
        backgroundColor: '#f3edef',
        opacity: 0.8
    },

    textoSelector: {
        color: '#49343b',
        fontSize: 14
    },

    placeholder: {
        color: '#999'
    },

    flecha: {
        color: '#852d42',
        fontSize: 12
    },

    listaUsuarios: {
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 10,
        marginTop: 6,
        maxHeight: 170,
        backgroundColor: '#ffffff',
        overflow: 'hidden'
    },

    opcionUsuario: {
        paddingVertical: 13,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f3e7ea'
    },

    opcionUsuarioActiva: {
        backgroundColor: '#f8e9ed'
    },

    textoOpcionUsuario: {
        color: '#49343b',
        fontSize: 14
    },

    textoOpcionActivo: {
        color: '#852d42',
        fontWeight: 'bold'
    },

    sinUsuarios: {
        padding: 14,
        color: '#888',
        fontSize: 13
    },

    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 10,
        paddingHorizontal: 13,
        backgroundColor: '#fffafa',
        color: '#49343b',
        fontSize: 15,
        outlineStyle: 'none'
    },

    ayuda: {
        fontSize: 12,
        color: '#999',
        marginTop: 6
    },

    contenedorTipos: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },

    botonTipo: {
        borderWidth: 1,
        borderColor: '#e2cbd0',
        backgroundColor: '#fffafa',
        borderRadius: 10,
        paddingVertical: 11,
        paddingHorizontal: 13
    },

    botonTipoActivo: {
        backgroundColor: '#852d42',
        borderColor: '#852d42'
    },

    textoTipo: {
        color: '#76535d',
        fontSize: 13,
        fontWeight: '500'
    },

    textoTipoActivo: {
        color: '#ffffff',
        fontWeight: 'bold'
    },

    botones: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
        gap: 12
    },

    botonCancelar: {
        flex: 1,
        height: 48,
        backgroundColor: '#f0e7e9',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoCancelar: {
        color: '#852d42',
        fontWeight: 'bold'
    },

    botonGuardar: {
        flex: 1,
        height: 48,
        backgroundColor: '#852d42',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    botonDeshabilitado: {
        opacity: 0.6
    },

    textoGuardar: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 15
    },

    mensaje: {
        padding: 14,
        borderRadius: 10,
        marginBottom: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    mensajeError: {
        backgroundColor: '#fde5e5',
        borderLeftWidth: 4,
        borderLeftColor: '#c62828'
    },

    mensajeExito: {
        backgroundColor: '#e4f5e9',
        borderLeftWidth: 4,
        borderLeftColor: '#26934c'
    },

    textoMensaje: {
        flex: 1,
        color: '#49343b',
        fontSize: 13
    },

    cerrarMensaje: {
        color: '#49343b',
        fontSize: 23,
        marginLeft: 10
    },

    cargando: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    textoCargando: {
        color: '#852d42',
        marginTop: 12
    },

    modalConfirmacion: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#ffffff',
        borderRadius: 18,
        padding: 25
    },

    tituloConfirmacion: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#852d42'
    },

    textoConfirmacion: {
        color: '#666',
        marginTop: 12,
        lineHeight: 22
    },

    botonEliminarConfirmar: {
        flex: 1,
        height: 48,
        backgroundColor: '#b72424',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    }

});