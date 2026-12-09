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

import DateTimePicker from '@react-native-community/datetimepicker';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import CardUser from './components/listUser';

export default function UserModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [userList, setUserList] = useState([]);

    const [busqueda, setBusqueda] = useState('');

    const [modalVisible, setModalVisible] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(false);

    const [usuarioEliminar, setUsuarioEliminar] = useState(null);
    const [usuarioEditando, setUsuarioEditando] = useState(null);

    const [nombre, setNombre] = useState('');
    const [fechaNacimiento, setFechaNacimiento] = useState('');
    const [ciudad, setCiudad] = useState('');

    const [mostrarCalendario, setMostrarCalendario] = useState(false);

    const [cargando, setCargando] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const [mensaje, setMensaje] = useState({
        tipo: '',
        texto: ''
    });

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

    // Calcular edad
    function calcularEdad(fecha) {

        if (!fecha) return '';

        const nacimiento = new Date(`${fecha}T00:00:00`);
        const hoy = new Date();

        let edad = hoy.getFullYear() - nacimiento.getFullYear();

        const mes = hoy.getMonth() - nacimiento.getMonth();

        if (
            mes < 0 ||
            (mes === 0 && hoy.getDate() < nacimiento.getDate())
        ) {
            edad--;
        }

        return edad >= 0 ? edad : '';
    }

    // Consultar usuarios
    const fetchData = useCallback(async () => {

        try {

            setCargando(true);

            const token = await obtenerToken();

            const respuesta = await axios.get(
                `${urlApi}/usuarios`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUserList(respuesta.data.usuarios || []);

        } catch (error) {

            mostrarMensaje(
                'error',
                error.response?.data?.error || error.message
            );
        } finally {

            setCargando(false);

        }
    }, [urlApi]);

useEffect(() => {
    let cancelado = false;

    queueMicrotask(() => {
        if (!cancelado) {
            fetchData();
        }
    });

    return () => {
        cancelado = true;
    };
}, [fetchData]);



    // Formatear fecha
    function formatearFecha(fecha) {

        if (!fecha) return '';

        const partes = fecha.split('-');

        if (partes.length !== 3) return fecha;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    // Limpiar formulario
    function cancelar() {

        setNombre('');
        setFechaNacimiento('');
        setCiudad('');

        setUsuarioEditando(null);
        setMostrarCalendario(false);
        setModalVisible(false);
    }

    // Abrir formulario para registrar
    function abrirRegistro() {

        cancelar();

        setMensaje({ tipo: '', texto: '' });

        setModalVisible(true);
    }

    // Abrir formulario para editar
    function editarUsuario(usuario) {

        setUsuarioEditando(usuario);

        setNombre(usuario.nombre || '');
        setFechaNacimiento(usuario.fecha_nacimiento || '');
        setCiudad(usuario.ciudad || '');

        setMostrarCalendario(false);
        setMensaje({ tipo: '', texto: '' });

        setModalVisible(true);
    }

    // Registrar o actualizar persona
    async function saveUser() {

        setMensaje({ tipo: '', texto: '' });

        if (!nombre.trim()) {

            mostrarMensaje(
                'error',
                'Debes ingresar el nombre de la persona.'
            );

            return;
        }

        if (!fechaNacimiento) {

            mostrarMensaje(
                'error',
                'Debes seleccionar la fecha de nacimiento.'
            );

            return;
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)) {

            mostrarMensaje(
                'error',
                'La fecha de nacimiento no tiene un formato válido.'
            );

            return;
        }

        const fechaSeleccionada = new Date(
            `${fechaNacimiento}T00:00:00`
        );

        if (
            Number.isNaN(fechaSeleccionada.getTime()) ||
            fechaSeleccionada.toISOString().slice(0, 10) !== fechaNacimiento
        ) {

            mostrarMensaje(
                'error',
                'La fecha de nacimiento no es válida.'
            );

            return;
        }

        if (fechaSeleccionada > new Date()) {

            mostrarMensaje(
                'error',
                'La fecha de nacimiento no puede ser futura.'
            );

            return;
        }

        try {

            setGuardando(true);

            const token = await obtenerToken();

            const datosUsuario = {
                nombre: nombre.trim(),
                fecha_nacimiento: fechaNacimiento,
                ciudad: ciudad.trim() || null
            };

            if (usuarioEditando) {

                // Actualizar persona
                await axios.put(
                    `${urlApi}/usuarios/${usuarioEditando.id}`,
                    datosUsuario,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                cancelar();

                mostrarMensaje(
                    'exito',
                    '¡Los datos de la persona se actualizaron correctamente!'
                );

            } else {

                // Registrar persona
                await axios.post(
                    `${urlApi}/usuarios`,
                    datosUsuario,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                cancelar();

                mostrarMensaje(
                    'exito',
                    '¡La persona se registró correctamente!'
                );
            }

            await fetchData();

        } catch (error) {

            mostrarMensaje(
                'error',
                error.response?.data?.error ||
                'No fue posible guardar los datos de la persona.'
            );

        } finally {

            setGuardando(false);

        }
    }

    // Seleccionar fecha
    function seleccionarFecha(event, fecha) {

        setMostrarCalendario(false);

        if (event?.type === 'dismissed') {
            return;
        }

        if (fecha) {

            const anio = fecha.getFullYear();
            const mes = String(fecha.getMonth() + 1).padStart(2, '0');
            const dia = String(fecha.getDate()).padStart(2, '0');

            setFechaNacimiento(`${anio}-${mes}-${dia}`);
        }
    }

    // Abrir confirmación de eliminación
    function confirmarEliminar(usuario) {

        setUsuarioEliminar(usuario);
        setModalEliminar(true);
    }

    // Eliminar persona
    async function deleteData() {

        if (!usuarioEliminar) return;

        try {

            const token = await obtenerToken();

            await axios.delete(
                `${urlApi}/usuarios/${usuarioEliminar.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setModalEliminar(false);
            setUsuarioEliminar(null);

            mostrarMensaje(
                'exito',
                'La persona se eliminó correctamente.'
            );

            await fetchData();

        } catch (error) {

            setModalEliminar(false);

            mostrarMensaje(
                'error',
                error.response?.data?.error ||
                'No fue posible eliminar la persona.'
            );
        }
    }

    // Buscar personas
    const usuariosFiltrados = userList.filter((usuario) => {

        const texto = busqueda.toLowerCase().trim();

        if (!texto) return true;

        return (
            usuario.nombre?.toLowerCase().includes(texto) ||
            usuario.ciudad?.toLowerCase().includes(texto) ||
            usuario.fecha_nacimiento?.includes(texto) ||
            formatearFecha(usuario.fecha_nacimiento).includes(texto) ||
            String(calcularEdad(usuario.fecha_nacimiento)).includes(texto)
        );
    });

    // Fecha máxima permitida
    const hoy = new Date();

    const fechaActual = [
        hoy.getFullYear(),
        String(hoy.getMonth() + 1).padStart(2, '0'),
        String(hoy.getDate()).padStart(2, '0')
    ].join('-');

    return (

        <View style={styles.content}>

            {/* ENCABEZADO */}

            <View style={styles.encabezado}>

                <View>
                    <Text style={styles.titulo}>
                        Mis usuarios
                    </Text>

                    <Text style={styles.subtitulo}>
                        Administra tus personas registradas
                    </Text>
                </View>

                <Text style={styles.contador}>
                    {userList.length}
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
                        <Text style={styles.cerrarMensaje}>×</Text>
                    </Pressable>

                </View>

            )}

            {/* BUSCADOR */}

            <View style={styles.buscadorContainer}>

                <Text style={styles.etiquetaBuscador}>
                    Buscar personas
                </Text>

                <View style={styles.buscadorCaja}>

                    <Text style={styles.iconoBuscar}>
                        ⌕
                    </Text>

                    <TextInput
                        style={styles.buscador}
                        placeholder="Nombre, ciudad, fecha o edad..."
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
                    {usuariosFiltrados.length} resultado(s)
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
                        Cargando personas...
                    </Text>

                </View>

            ) : (

                <FlatList
                    data={usuariosFiltrados}
                    keyExtractor={(item) => item.id.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.lista}
                    ListEmptyComponent={

                        <View style={styles.vacio}>

                            <Text style={styles.iconoVacio}>
                                ♙
                            </Text>

                            <Text style={styles.tituloVacio}>
                                {userList.length === 0
                                    ? 'Todavía no hay personas'
                                    : 'No encontramos resultados'}
                            </Text>

                            <Text style={styles.textoVacio}>
                                {userList.length === 0
                                    ? 'Utiliza el botón de abajo para registrar tu primera persona.'
                                    : 'Prueba con otro nombre, ciudad, fecha o edad.'}
                            </Text>

                        </View>

                    }
                    renderItem={({ item }) => (

                        <View style={styles.tarjetaContenedor}>

                            <CardUser
                                id={item.id}
                                nombre={item.nombre}
                                fecha_nacimiento={item.fecha_nacimiento}
                                edad={calcularEdad(item.fecha_nacimiento)}
                                ciudad={item.ciudad}
                                deleteUser={() => confirmarEliminar(item)}
                            />

                            <Pressable
                                style={styles.botonEditar}
                                onPress={() => editarUsuario(item)}
                            >

                                <Text style={styles.textoEditar}>
                                    ✎ Editar persona
                                </Text>

                            </Pressable>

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
                    Agregar persona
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
                                    {usuarioEditando
                                        ? 'Editar persona'
                                        : 'Registrar persona'}
                                </Text>

                                <Text style={styles.subtituloModal}>
                                    Completa los siguientes datos.
                                </Text>

                            </View>

                            {/* NOMBRE */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Nombre completo *
                                </Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Ej. María Rodríguez"
                                    placeholderTextColor="#999"
                                    value={nombre}
                                    onChangeText={setNombre}
                                    maxLength={100}
                                />

                            </View>

                            {/* FECHA DE NACIMIENTO */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Fecha de nacimiento *
                                </Text>

                                {Platform.OS === 'web' ? (

                                    <View style={styles.selectorFechaWeb}>

                                        {React.createElement('input', {

                                            type: 'date',

                                            value: fechaNacimiento,

                                            max: fechaActual,

                                            onChange: (event) => {
                                                setFechaNacimiento(
                                                    event.target.value
                                                );
                                            },

                                            style: {
                                                width: '100%',
                                                height: '48px',
                                                border: '1px solid #e2cbd0',
                                                borderRadius: '10px',
                                                padding: '0 12px',
                                                fontSize: '15px',
                                                color: '#49343b',
                                                backgroundColor: '#fffafa',
                                                boxSizing: 'border-box',
                                                fontFamily: 'Arial'
                                            }

                                        })}

                                    </View>

                                ) : (

                                    <>

                                        <Pressable
                                            style={styles.selectorFecha}
                                            onPress={() => setMostrarCalendario(true)}
                                        >

                                            <Text style={[
                                                styles.textoFecha,
                                                !fechaNacimiento && styles.placeholder
                                            ]}>
                                                {fechaNacimiento
                                                    ? formatearFecha(fechaNacimiento)
                                                    : 'Seleccionar fecha'}
                                            </Text>

                                            <Text style={styles.iconoCalendario}>
                                                ▦
                                            </Text>

                                        </Pressable>

                                        {mostrarCalendario && (

                                            <DateTimePicker
                                                value={
                                                    fechaNacimiento
                                                        ? new Date(`${fechaNacimiento}T00:00:00`)
                                                        : new Date()
                                                }
                                                mode="date"
                                                display="default"
                                                maximumDate={new Date()}
                                                onChange={seleccionarFecha}
                                            />

                                        )}

                                    </>

                                )}

                            </View>

                            {/* EDAD AUTOMÁTICA */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Edad
                                </Text>

                                <View style={styles.edadContainer}>

                                    <Text style={styles.edadTexto}>
                                        {fechaNacimiento
                                            ? `${calcularEdad(fechaNacimiento)} años`
                                            : 'Se calculará al seleccionar la fecha'}
                                    </Text>

                                    <Text style={styles.iconoEdad}>
                                        ♙
                                    </Text>

                                </View>

                                <Text style={styles.ayuda}>
                                    La edad se calcula automáticamente y no se puede modificar.
                                </Text>

                            </View>

                            {/* CIUDAD */}

                            <View style={styles.campo}>

                                <Text style={styles.etiqueta}>
                                    Ciudad
                                </Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Ej. Medellín"
                                    placeholderTextColor="#999"
                                    value={ciudad}
                                    onChangeText={setCiudad}
                                    maxLength={100}
                                />

                                <Text style={styles.ayuda}>
                                    Este campo es opcional.
                                </Text>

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
                                    onPress={saveUser}
                                    disabled={guardando}
                                >

                                    {guardando ? (

                                        <ActivityIndicator color="#fff" />

                                    ) : (

                                        <Text style={styles.textoGuardar}>
                                            {usuarioEditando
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
                            ¿Eliminar persona?
                        </Text>

                        <Text style={styles.textoConfirmacion}>
                            ¿Estás segura de que deseas eliminar a
                            {' '}{usuarioEliminar?.nombre}?
                        </Text>

                        <View style={styles.botones}>

                            <Pressable
                                style={styles.botonCancelar}
                                onPress={() => setModalEliminar(false)}
                            >

                                <Text style={styles.textoCancelar}>
                                    Cancelar
                                </Text>

                            </Pressable>

                            <Pressable
                                style={styles.botonEliminar}
                                onPress={deleteData}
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
        marginTop: 5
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

    tarjetaContenedor: {
        marginBottom: 15
    },

    botonEditar: {
        backgroundColor: '#f0e2e6',
        borderRadius: 10,
        padding: 11,
        alignItems: 'center',
        marginTop: 7
    },

    textoEditar: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 14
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

    selectorFecha: {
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

    selectorFechaWeb: {
        width: '100%'
    },

    textoFecha: {
        color: '#49343b',
        fontSize: 15
    },

    placeholder: {
        color: '#999'
    },

    iconoCalendario: {
        fontSize: 21,
        color: '#852d42'
    },

    edadContainer: {
        height: 48,
        borderWidth: 1,
        borderColor: '#e2cbd0',
        borderRadius: 10,
        paddingHorizontal: 13,
        backgroundColor: '#f5edef',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    edadTexto: {
        color: '#852d42',
        fontWeight: 'bold',
        fontSize: 15
    },

    iconoEdad: {
        color: '#852d42',
        fontSize: 21
    },

    ayuda: {
        fontSize: 12,
        color: '#999',
        marginTop: 6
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

    botonEliminar: {
        flex: 1,
        height: 48,
        backgroundColor: '#b72424',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    }

});