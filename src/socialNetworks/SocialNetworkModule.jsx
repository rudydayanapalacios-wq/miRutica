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

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SocialNetworkModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [networkList, setNetworkList] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [cargando, setCargando] = useState(false);

    const [redSocialId, setRedSocialId] = useState(null);
    const [nombre, setNombre] = useState('');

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

    // Consultar redes sociales
    async function fetchNetworks() {
        try {
            setCargando(true);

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
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        fetchNetworks();
    }, []);

    // Abrir registro
    function abrirRegistro() {
        setRedSocialId(null);
        setNombre('');
        setModalVisible(true);
    }

    // Abrir edición
    function abrirEdicion(redSocial) {
        setRedSocialId(redSocial.id);
        setNombre(redSocial.nombre);
        setModalVisible(true);
    }

    // Cerrar formulario
    function cancelar() {
        setRedSocialId(null);
        setNombre('');
        setModalVisible(false);
    }

    // Registrar o actualizar red social
    async function guardarRedSocial() {

        if (!nombre.trim()) {
            Alert.alert(
                'Atención',
                'El nombre de la red social es obligatorio.'
            );
            return;
        }

        if (nombre.trim().length > 50) {
            Alert.alert(
                'Atención',
                'El nombre no puede superar los 50 caracteres.'
            );
            return;
        }

        try {
            const token = await obtenerToken();

            const configuracion = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            if (redSocialId) {

                await axios.put(
                    `${urlApi}/redes-sociales/${redSocialId}`,
                    { nombre: nombre.trim() },
                    configuracion
                );

                Alert.alert(
                    'Éxito',
                    'Red social actualizada correctamente.'
                );

            } else {

                await axios.post(
                    `${urlApi}/redes-sociales`,
                    { nombre: nombre.trim() },
                    configuracion
                );

                Alert.alert(
                    'Éxito',
                    'Red social registrada correctamente.'
                );
            }

            cancelar();
            fetchNetworks();

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        }
    }

    // Eliminar red social
    function eliminarRedSocial(id) {

        Alert.alert(
            'Eliminar red social',
            '¿Deseas eliminar esta red social?',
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
                            const token = await obtenerToken();

                            await axios.delete(
                                `${urlApi}/redes-sociales/${id}`,
                                {
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    }
                                }
                            );

                            Alert.alert(
                                'Éxito',
                                'Red social eliminada correctamente.'
                            );

                            fetchNetworks();

                        } catch (error) {
                            Alert.alert(
                                'No se pudo eliminar',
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
                    REDES SOCIALES
                </Text>
            </View>

            {cargando ? (
                <ActivityIndicator size="large" color="#8b3030" />
            ) : (
                <FlatList
                    data={networkList}
                    keyExtractor={(item) => item.id.toString()}
                    ListEmptyComponent={
                        <Text style={styles.mensaje}>
                            No hay redes sociales registradas.
                        </Text>
                    }
                    renderItem={({ item }) => (
                        <View style={styles.card}>

                            <Text style={styles.label}>
                                Nombre:
                            </Text>

                            <Text style={styles.nombre}>
                                {item.nombre}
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
                                    onPress={() => eliminarRedSocial(item.id)}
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
                            {redSocialId
                                ? 'ACTUALIZAR RED SOCIAL'
                                : 'REGISTRAR RED SOCIAL'}
                        </Text>
                    </View>

                    <View style={styles.contenedorInput}>

                        <Text style={styles.label}>
                            Nombre de la red social
                        </Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="Ejemplo: Instagram"
                            value={nombre}
                            onChangeText={setNombre}
                            maxLength={50}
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
                            onPress={guardarRedSocial}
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

    nombre: {
        fontSize: 18,
        fontWeight: 'bold',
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