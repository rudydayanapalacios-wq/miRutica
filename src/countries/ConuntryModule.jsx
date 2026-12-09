import React from 'react';
import {StyleSheet, View, Text, Pressable, Modal, TextInput, FlatList} from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import CardCountry, {deleteCountry} from './componenets/listCountry';

export default function CountryModule() {

    const urlApi = process.env.EXPO_PUBLIC_API_URL;
    const [countryList, setCountryList] = useState([]);
    const [ModalVisible, setModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [flag, setFlag] = useState('');
    const [image, setImage] = useState('');


    //funcion para listar
    async function fetchData() {
        try {
            const country = await axios.get(`${urlApi}/countries`);
            console.log(country);
            setCountryList(country.data.data);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        void Promise.resolve().then(fetchData);
    }, []);

    // Función para eliminar
    async function deleteData(id) {
        try {
            await axios.delete(`${urlApi}/countries/${id}`);
            fetchData();
        } catch (error) {
            console.log('Error al eliminar:', error.response.data);
            console.log('Estado:', error.response.status);
        }
    };


    // Función para cancelar
    function cancelar() {
        setName('');
        setCode('');
        setFlag('');
        setImage('');
        setModalVisible(false);
    }


    // Función para registrar país
    async function saveCountry() {
        try {
            const data = {
                name: name,
                code: code,
                flag: flag,
                image: image
            };

            await axios.post(`${urlApi}/countries`, data);

            fetchData();
            cancelar();

        } catch (error) {
            console.log('Error al registrar:', error.response.data);
        }
    }


    return (
        <View style={styles.content}>

            <View style={styles.title}>
                <Text style={styles.titleText}>LISTADO DE PAÍSES</Text>
            </View>

            {/* Lista de países */}
            <View style={styles.list}>
               <FlatList
                    style={{ flex: 1 }}
                    data={countryList}
                    keyExtractor={(item) => item._id}
                    showsVerticalScrollIndicator={true}
                    renderItem={({item}) => (
                        <CardCountry
                            id={item._id}
                            name={item.name}
                            code={item.code}
                            flag={item.flag}
                            image={item.image}
                            deleteCountry={deleteData}
                        />
                    )}
                />
            </View>

            {/* Botón flotante */}
            <Pressable
                style={styles.nuevaCategory}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.textoBoton}>+</Text>
            </Pressable>

            {/* Modal */}
            <Modal visible={ModalVisible} onRequestClose={() => setModalVisible(false)}>

                <View style={styles.modalContent}>
                    <View style={styles.Header}>
                        <Text style={styles.titleModal}>
                            CREA UN NUEVO PAÍS
                        </Text>
                    </View>

                    <View style={styles.contenedorInput}>
                        <Text style={styles.input}>Nombre</Text>
                        <TextInput
                            style={styles.inputs}
                            placeholder="Nombre del país"
                            value={name}
                            onChangeText={setName}
                        />

                        <Text style={styles.input}>Código</Text>
                        <TextInput
                            style={styles.inputs}
                            placeholder="Código del país"
                            value={code}
                            onChangeText={setCode}
                        />

                        <Text style={styles.input}>Bandera</Text>
                        <TextInput
                            style={styles.inputs}
                            placeholder="Bandera del país"
                            value={flag}
                            onChangeText={setFlag}
                        />

                        <Text style={styles.input}>Imagen</Text>
                        <TextInput
                            style={styles.inputs}
                            placeholder="URL de la imagen"
                            value={image}
                            onChangeText={setImage}
                        />
                    </View>

                    <View style={styles.contenedorBotones}>
                        <Pressable style={styles.botones} onPress={cancelar}>
                            <Text style={styles.textoBoton}>Cancelar</Text>
                        </Pressable>

                        <Pressable style={styles.botones2} onPress={saveCountry}>
                            <Text style={styles.textoBoton}>Aceptar</Text>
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
        backgroundColor: '#fff7f7',
        borderRadius: 15,
    },

    title: {
        backgroundColor: '#8b3030',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        marginBottom: 15,
    },
    titleText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#f6f7ed',
    },

    list: {
        flex: 1,
        backgroundColor: '#ffffff',
        padding: 10,
        borderRadius: 12,
        minHeight: 0,
    },

    nuevaCategory: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: '#b72424',
        width: 60,
        height: 60,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
    },

    textoBoton: {
        color: '#fff',
        fontSize: 20,
        textAlign: 'center',
        marginTop: 5,
    },

    modalContent: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        backgroundColor: '#fff7f7',
    },

    Header: {
        backgroundColor: '#8b3030',
        padding: 20,
        borderRadius: 15,
        marginBottom: 25,
    },

    titleModal: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#f6f7ed',
    },

    contenedorInput: {
        gap: 12,
        backgroundColor: '#ffffff',
        padding: 20,
        borderRadius: 15,
    },

    inputs: {
        borderWidth: 1,
        borderColor: '#d9aaaa',
        borderRadius: 10,
        padding: 12,
        color: '#333333',
        backgroundColor: '#ffffff',
    },

    contenedorBotones: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 25,
    },

    botones: {
        backgroundColor: '#777777',
        width: 110,
        padding: 12,
        alignItems: 'center',
        borderRadius: 10,
        fontSize: 17,
    },

    botones2: {
        backgroundColor: '#8b3030',
        width: 110,
        padding: 12,
        alignItems: 'center',
        borderRadius: 10,
        fontSize: '17',
    },

    input: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#380505',
    }
});