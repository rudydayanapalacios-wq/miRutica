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

export default function PhoneModule() {

    const urlApi = process.env.EXPO_PUBLIC_GESTION_URL;

    const [phoneList, setPhoneList] = useState([]);
    const [userList, setUserList] = useState([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [cargando, setCargando] = useState(false);

    const [telefonoId, setTelefonoId] = useState(null);
    const [usuarioId, setUsuarioId] = useState('');
    const [numero, setNumero] = useState('');
    const [tipo, setTipo] = useState('Celular');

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

    // Consultar teléfonos
    async function fetchPhones() {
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

            setPhoneList(respuesta.data.telefonos);

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        } finally {
            setCargando(false);
        }
    }

    // Consultar personas
    async function fetchUsers() {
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

            setUserList(respuesta.data.usuarios);

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        }
    }

    useEffect(() => {
        fetchPhones();
        fetchUsers();
    }, []);

    // Abrir formulario para registrar
    function abrirRegistro() {
        setTelefonoId(null);
        setUsuarioId(userList.length ? String(userList[0].id) : '');
        setNumero('');
        setTipo('Celular');
        setModalVisible(true);
    }

    // Abrir formulario para actualizar
    function abrirEdicion(telefono) {
        setTelefonoId(telefono.id);
        setUsuarioId(String(telefono.usuario_id));
        setNumero(telefono.numero);
        setTipo(telefono.tipo);
        setModalVisible(true);
    }

    // Cerrar formulario
    function cancelar() {
        setTelefonoId(null);
        setUsuarioId('');
        setNumero('');
        setTipo('Celular');
        setModalVisible(false);
    }

    // Registrar o actualizar teléfono
    async function guardarTelefono() {

        if (!usuarioId || !numero.trim()) {
            Alert.alert(
                'Atención',
                'Selecciona una persona e ingresa el número telefónico.'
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

            const datos = {
                numero: numero.trim(),
                tipo
            };

            if (telefonoId) {

                await axios.put(
                    `${urlApi}/telefonos/${telefonoId}`,
                    datos,
                    configuracion
                );

                Alert.alert('Éxito', 'Teléfono actualizado correctamente.');

            } else {

                await axios.post(
                    `${urlApi}/telefonos`,
                    {
                        usuario_id: Number(usuarioId),
                        ...datos
                    },
                    configuracion
                );

                Alert.alert('Éxito', 'Teléfono registrado correctamente.');
            }

            cancelar();
            fetchPhones();

        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.error || error.message
            );
        }
    }

    // Eliminar teléfono
    function eliminarTelefono(id) {
        Alert.alert(
            'Eliminar teléfono',
            '¿Deseas eliminar este teléfono?',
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
                                `${urlApi}/telefonos/${id}`,
                                {
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    }
                                }
                            );

                            Alert.alert(
                                'Éxito',
                                'Teléfono eliminado correctamente.'
                            );

                            fetchPhones();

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
                    LISTADO DE TELÉFONOS
                </Text>
            </View>

            {cargando ? (
                <ActivityIndicator size="large" color="#8b3030" />
            ) : (
                <FlatList
                    data={phoneList}
                    keyExtractor={(item) => item.id.toString()}
                    ListEmptyComponent={
                        <Text style={styles.mensaje}>
                            No hay teléfonos registrados.
                        </Text>
                    }
                    renderItem={({ item }) => (
                        <View style={styles.card}>

                            <Text style={styles.label}>Persona:</Text>
                            <Text style={styles.dato}>
                                {item.usuario}
                            </Text>

                            <Text style={styles.label}>Número:</Text>
                            <Text>{item.numero}</Text>

                            <Text style={styles.label}>Tipo:</Text>
                            <Text>{item.tipo}</Text>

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
                                    onPress={() => eliminarTelefono(item.id)}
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
                            {telefonoId ? 'ACTUALIZAR TELÉFONO' : 'REGISTRAR TELÉFONO'}
                        </Text>
                    </View>

                    <View style={styles.contenedorInput}>

                        <Text style={styles.label}>Persona</Text>

                        <Picker
                            selectedValue={usuarioId}
                            onValueChange={setUsuarioId}
                            enabled={!telefonoId}
                        >
                            {userList.map((usuario) => (
                                <Picker.Item
                                    key={usuario.id}
                                    label={usuario.nombre}
                                    value={String(usuario.id)}
                                />
                            ))}
                        </Picker>

                        <Text style={styles.label}>Número telefónico</Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="Ejemplo: 3001234567"
                            value={numero}
                            onChangeText={setNumero}
                            keyboardType="phone-pad"
                        />

                        <Text style={styles.label}>Tipo de teléfono</Text>

                        <Picker
                            selectedValue={tipo}
                            onValueChange={setTipo}
                        >
                            <Picker.Item label="Celular" value="Celular" />
                            <Picker.Item label="Fijo" value="Fijo" />
                            <Picker.Item label="Trabajo" value="Trabajo" />
                            <Picker.Item label="Otro" value="Otro" />
                        </Picker>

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
                            onPress={guardarTelefono}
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