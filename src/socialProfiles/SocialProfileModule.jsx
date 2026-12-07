import { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    Pressable,
    Modal,
    TextInput,
    FlatList,
    Alert,
    ActivityIndicator
} from 'react-native';

import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SocialProfileModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [profileList, setProfileList] = useState([]);
    const [userList, setUserList] = useState([]);
    const [networkList, setNetworkList] = useState([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [cargando, setCargando] = useState(false);

    const [usuarioId, setUsuarioId] = useState('');
    const [redSocialId, setRedSocialId] = useState('');
    const [url, setUrl] = useState('');

    const [perfilEditando, setPerfilEditando] = useState(null);

    // Obtener token
    async function obtenerToken() {
        const session = await AsyncStorage.getItem('@session');

        if (!session) {
            throw new Error('No hay una sesión iniciada');
        }

        const datos = JSON.parse(session);

        if (!datos.token) {
            throw new Error('No se encontró el token');
        }

        return datos.token;
    }

    // Obtener configuración de autorización
    async function obtenerConfiguracion() {
        const token = await obtenerToken();

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }

    // Consultar perfiles sociales
    async function fetchProfiles() {
        try {
            setCargando(true);

            const configuracion = await obtenerConfiguracion();

            const respuesta = await axios.get(
                `${urlApi}/perfiles-sociales`,
                configuracion
            );

            setProfileList(respuesta.data.perfiles);

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        } finally {
            setCargando(false);
        }
    }

    // Consultar personas y redes sociales
    async function fetchOptions() {
        try {
            const configuracion = await obtenerConfiguracion();

            const [respuestaUsuarios, respuestaRedes] = await Promise.all([
                axios.get(`${urlApi}/usuarios`, configuracion),
                axios.get(`${urlApi}/redes-sociales`, configuracion)
            ]);

            setUserList(respuestaUsuarios.data.usuarios);

            setNetworkList(
                Array.isArray(respuestaRedes.data)
                    ? respuestaRedes.data
                    : respuestaRedes.data.redesSociales || []
            );

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        }
    }

    useEffect(() => {
        fetchProfiles();
        fetchOptions();
    }, []);

    // Limpiar formulario
    function cancelar() {
        setUsuarioId('');
        setRedSocialId('');
        setUrl('');
        setPerfilEditando(null);
        setModalVisible(false);
    }

    // Abrir formulario de registro
    function abrirRegistro() {

        setPerfilEditando(null);

        setUsuarioId(
            userList.length ? String(userList[0].id) : ''
        );

        setRedSocialId(
            networkList.length ? String(networkList[0].id) : ''
        );

        setUrl('');
        setModalVisible(true);
    }

    // Abrir formulario de edición
    function abrirEdicion(perfil) {
        setPerfilEditando(perfil);

        setUsuarioId(String(perfil.usuario_id));
        setRedSocialId(String(perfil.red_social_id));
        setUrl(perfil.url);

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

    // Registrar o actualizar perfil
    async function guardarPerfil() {

        if (!usuarioId || !redSocialId || !url.trim()) {
            Alert.alert(
                'Atención',
                'Selecciona una persona, una red social e ingresa la URL.'
            );
            return;
        }

        if (!validarUrl(url.trim())) {
            Alert.alert(
                'Atención',
                'Ingresa una URL válida que comience por http:// o https://.'
            );
            return;
        }

        try {
            const configuracion = await obtenerConfiguracion();

            if (perfilEditando) {

                await axios.put(
                    `${urlApi}/perfiles-sociales/${perfilEditando.usuario_id}/${perfilEditando.red_social_id}`,
                    {
                        url: url.trim()
                    },
                    configuracion
                );

                Alert.alert(
                    'Éxito',
                    'Perfil social actualizado correctamente.'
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

                Alert.alert(
                    'Éxito',
                    'Perfil social registrado correctamente.'
                );
            }

            cancelar();
            fetchProfiles();

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        }
    }

    // Eliminar perfil social
    function eliminarPerfil(perfil) {

        Alert.alert(
            'Eliminar perfil social',
            '¿Deseas eliminar este perfil social?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const configuracion = await obtenerConfiguracion();

                            await axios.delete(
                                `${urlApi}/perfiles-sociales/${perfil.usuario_id}/${perfil.red_social_id}`,
                                configuracion
                            );

                            Alert.alert(
                                'Éxito',
                                'Perfil social eliminado correctamente.'
                            );

                            fetchProfiles();

                        } catch (error) {
                            Alert.alert(
                                'Error',
                                error.response?.data?.error || error.message
                            );
                        }
                    }
                }
            ]
        );
    }

    return (
        <View style={styles.content}>

            <View style={styles.titulocontent}>
                <Text style={styles.titulo}>
                    PERFILES SOCIALES
                </Text>
            </View>

            {cargando ? (
                <ActivityIndicator size="large" color="#8b3030" />
            ) : (
                <FlatList
                    data={profileList}
                    keyExtractor={(item) =>
                        `${item.usuario_id}-${item.red_social_id}`
                    }
                    ListEmptyComponent={
                        <Text style={styles.mensaje}>
                            No hay perfiles sociales registrados.
                        </Text>
                    }
                    renderItem={({ item }) => (
                        <View style={styles.card}>

                            <Text style={styles.label}>
                                Persona:
                            </Text>

                            <Text style={styles.dato}>
                                {item.usuario}
                            </Text>

                            <Text style={styles.label}>
                                Red social:
                            </Text>

                            <Text style={styles.dato}>
                                {item.red_social}
                            </Text>

                            <Text style={styles.label}>
                                URL:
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
                                    onPress={() => eliminarPerfil(item)}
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

            <Pressable
                style={styles.botonAgregar}
                onPress={abrirRegistro}
            >
                <Text style={styles.textoAgregar}>+</Text>
            </Pressable>

            <Modal
                visible={modalVisible}
                animationType="slide"
                onRequestClose={cancelar}
            >
                <View style={styles.modalContent}>

                    <View style={styles.Header}>
                        <Text style={styles.titleModal}>
                            {perfilEditando
                                ? 'ACTUALIZAR PERFIL'
                                : 'REGISTRAR PERFIL'}
                        </Text>
                    </View>

                    <View style={styles.contenedorInput}>

                        <Text style={styles.label}>
                            Persona
                        </Text>

                        <Picker
                            selectedValue={usuarioId}
                            onValueChange={setUsuarioId}
                            enabled={!perfilEditando}
                        >
                            {userList.map(usuario => (
                                <Picker.Item
                                    key={usuario.id}
                                    label={usuario.nombre}
                                    value={String(usuario.id)}
                                />
                            ))}
                        </Picker>

                        <Text style={styles.label}>
                            Red social
                        </Text>

                        <Picker
                            selectedValue={redSocialId}
                            onValueChange={setRedSocialId}
                            enabled={!perfilEditando}
                        >
                            {networkList.map(red => (
                                <Picker.Item
                                    key={red.id}
                                    label={red.nombre}
                                    value={String(red.id)}
                                />
                            ))}
                        </Picker>

                        <Text style={styles.label}>
                            URL del perfil
                        </Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="https://www.instagram.com/usuario"
                            value={url}
                            onChangeText={setUrl}
                            autoCapitalize="none"
                            keyboardType="url"
                        />

                    </View>

                    <View style={styles.contenedorBotones}>

                        <Pressable
                            style={styles.botones}
                            onPress={cancelar}
                        >
                            <Text style={styles.textoBoton}>
                                Cancelar
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.botones2}
                            onPress={guardarPerfil}
                        >
                            <Text style={styles.textoBoton}>
                                Aceptar
                            </Text>
                        </Pressable>

                    </View>

                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({

    content: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff7f7'
    },

    titulocontent: {
        backgroundColor: '#8b3030',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        marginBottom: 15
    },

    titulo: {
        fontWeight: 'bold',
        fontSize: 20,
        color: '#ffffff'
    },

    mensaje: {
        textAlign: 'center',
        marginTop: 25,
        color: '#777777'
    },

    card: {
        padding: 15,
        backgroundColor: '#fae4e4',
        marginTop: 15,
        borderRadius: 15,
        borderLeftWidth: 5,
        borderLeftColor: '#952222'
    },

    label: {
        fontWeight: 'bold',
        color: '#8b3030',
        marginTop: 8
    },

    dato: {
        fontSize: 17,
        fontWeight: 'bold'
    },

    url: {
        color: '#555555',
        marginTop: 5
    },

    botonesCard: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 12
    },

    botonEditar: {
        backgroundColor: '#777777',
        padding: 9,
        borderRadius: 8,
        width: 90,
        alignItems: 'center'
    },

    botonEliminar: {
        backgroundColor: '#b72424',
        padding: 9,
        borderRadius: 8,
        width: 90,
        alignItems: 'center'
    },

    botonAgregar: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: '#b72424',
        borderRadius: 50,
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5
    },

    textoAgregar: {
        color: '#ffffff',
        fontSize: 32
    },

    modalContent: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        backgroundColor: '#fff7f7'
    },

    Header: {
        backgroundColor: '#8b3030',
        padding: 20,
        borderRadius: 12,
        marginBottom: 20
    },

    titleModal: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ffffff',
        textAlign: 'center'
    },

    contenedorInput: {
        backgroundColor: '#ffffff',
        padding: 20,
        borderRadius: 12
    },

    inputs: {
        borderWidth: 1,
        borderColor: '#d9aaaa',
        borderRadius: 8,
        padding: 10,
        marginTop: 8
    },

    contenedorBotones: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 20
    },

    botones: {
        backgroundColor: '#777777',
        width: 110,
        padding: 12,
        alignItems: 'center',
        borderRadius: 8
    },

    botones2: {
        backgroundColor: '#8b3030',
        width: 110,
        padding: 12,
        alignItems: 'center',
        borderRadius: 8
    },

    textoBoton: {
        color: '#ffffff',
        fontWeight: 'bold'
    }

});