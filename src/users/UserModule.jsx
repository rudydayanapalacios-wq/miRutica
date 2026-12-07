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
import CardUser from './components/listUser';

export default function UserModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [userList, setUserList] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);

    const [nombre, setNombre] = useState('');
    const [fechaNacimiento, setFechaNacimiento] = useState('');
    const [ciudad, setCiudad] = useState('');

    const [cargando, setCargando] = useState(false);

    // Obtener el token guardado
    async function obtenerToken() {
        const session = await AsyncStorage.getItem('@session');

        if (!session) {
            throw new Error('No hay una sesión iniciada');
        }

        const datos = JSON.parse(session);

        if (!datos.token) {
            throw new Error('No se encontró el token de autenticación');
        }

        return datos.token;
    }

    // Consultar personas
    async function fetchData() {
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

            setUserList(respuesta.data.usuarios);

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
        fetchData();
    }, []);

    // Limpiar formulario
    function cancelar() {
        setNombre('');
        setFechaNacimiento('');
        setCiudad('');
        setModalVisible(false);
    }

    // Registrar persona
    async function saveUser() {

        if (!nombre.trim() || !fechaNacimiento.trim()) {
            Alert.alert(
                'Atención',
                'El nombre y la fecha de nacimiento son obligatorios.'
            );
            return;
        }

        try {
            const token = await obtenerToken();

            await axios.post(
                `${urlApi}/usuarios`,
                {
                    nombre: nombre.trim(),
                    fecha_nacimiento: fechaNacimiento.trim(),
                    ciudad: ciudad.trim() || null
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            Alert.alert('Éxito', 'Persona registrada correctamente.');

            cancelar();
            fetchData();

        } catch (error) {
            Alert.alert(
                'Error al registrar',
                error.response?.data?.error || error.message
            );
        }
    }

    // Eliminar persona
    async function deleteData(id) {

        Alert.alert(
            'Eliminar persona',
            '¿Estás seguro de que deseas eliminar esta persona?',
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
                                `${urlApi}/usuarios/${id}`,
                                {
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    }
                                }
                            );

                            Alert.alert(
                                'Éxito',
                                'Persona eliminada correctamente.'
                            );

                            fetchData();

                        } catch (error) {
                            Alert.alert(
                                'Error al eliminar',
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
                    LISTADO DE USUARIOS
                </Text>
            </View>

            {cargando ? (
                <ActivityIndicator size="large" color="#8b3030" />
            ) : (
                <FlatList
                    data={userList}
                    keyExtractor={(item) => item.id.toString()}
                    showsVerticalScrollIndicator
                    ListEmptyComponent={
                        <Text style={styles.mensaje}>
                            No hay personas registradas.
                        </Text>
                    }
                    renderItem={({ item }) => (
                        <CardUser
                            id={item.id}
                            nombre={item.nombre}
                            fecha_nacimiento={item.fecha_nacimiento}
                            edad={item.edad}
                            ciudad={item.ciudad}
                            deleteUser={deleteData}
                        />
                    )}
                />
            )}

            <Pressable
                style={styles.botonAgregar}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.textoBoton}>+</Text>
            </Pressable>

            <Modal
                visible={modalVisible}
                onRequestClose={cancelar}
                animationType="slide"
            >
                <View style={styles.modalContent}>

                    <View style={styles.Header}>
                        <Text style={styles.titleModal}>
                            REGISTRAR PERSONA
                        </Text>
                    </View>

                    <View style={styles.contenedorInput}>

                        <Text style={styles.input}>Nombre</Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="Nombre de la persona"
                            value={nombre}
                            onChangeText={setNombre}
                            maxLength={100}
                        />

                        <Text style={styles.input}>
                            Fecha de nacimiento
                        </Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="AAAA-MM-DD"
                            value={fechaNacimiento}
                            onChangeText={setFechaNacimiento}
                        />

                        <Text style={styles.input}>Ciudad</Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="Ciudad (opcional)"
                            value={ciudad}
                            onChangeText={setCiudad}
                        />

                    </View>

                    <View style={styles.contenedorBotones}>

                        <Pressable
                            style={styles.botones}
                            onPress={cancelar}
                        >
                            <Text style={styles.textoBotonModal}>
                                Cancelar
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.botones2}
                            onPress={saveUser}
                        >
                            <Text style={styles.textoBotonModal}>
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
        fontSize: 22,
        color: '#ffffff'
    },

    mensaje: {
        textAlign: 'center',
        marginTop: 25,
        color: '#777777'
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

    textoBoton: {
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
        gap: 10,
        backgroundColor: '#ffffff',
        padding: 20,
        borderRadius: 12
    },

    input: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#8b3030'
    },

    inputs: {
        borderWidth: 1,
        borderColor: '#d9aaaa',
        borderRadius: 8,
        padding: 10,
        color: '#333333',
        backgroundColor: '#ffffff'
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

    textoBotonModal: {
        color: '#ffffff',
        fontWeight: 'bold'
    }

});