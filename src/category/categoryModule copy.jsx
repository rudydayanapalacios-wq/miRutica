import React from 'react';
import { StyleSheet, View, Text, Pressable, Modal, TextInput, FlatList } from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import CardCategory from './componenets/listCategory';

export default function CategoryModule() {

    const urlApi = process.env.EXPO_PUBLIC_API_URL;

    // Estados
    const [categoryList, setCategoryList] = useState([]);
    const [ModalViseble, setModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState('');


    // Funcion para listar
    async function fetchData() {
        try {
            const category = await axios.get(`${urlApi}/categories`);
            console.log(category);

            setCategoryList(category.data.data);

        } catch (error) {
            console.log(error);
        }
    }


    // Funcion para eliminar
    const deleteData = async (id) => {
        try {
            const category = await axios.delete(`${urlApi}/categories/${id}`);

            console.log(category.data);

            if (category.data?.success) {
                fetchData();
            }

        } catch (error) {
            console.log('Error al eliminar:', error.response?.data);
            console.log('Estado:', error.response?.status);
        }
    };


    // Funcion para cancelar
    function cancelar() {
        setName('');
        setDescription('');
        setImage('');
        setModalVisible(false);
    }


    // Funcion para registrar categoria
    const saveCategory = async () => {
        try {

            const category = await axios.post(`${urlApi}/categories`, {
                name: name,
                description: description,
                image: image
            });

            console.log(category.data);

            if (category.data?.success) {
                fetchData();
                cancelar();
            }

        } catch (error) {
            console.log('Error al registrar:', error.response?.data);
        }
    };


    // Ejecutar la funcion para listar cuando se carga el componente
    useEffect(() => {
        void Promise.resolve().then(fetchData);
    }, []);


    return (
        <View style={styles.content}>

            <View style={styles.title}>
                <Text style={styles.titleText}>LISTADO DE CATEGORÍAS</Text>
            </View>

            <View style={styles.list}>

                <FlatList
                    style={{ flex: 1 }}
                    data={categoryList}
                    keyExtractor={(item) => item._id.toString()}
                    renderItem={({ item }) => (
                        <CardCategory
                            id={item._id}
                            name={item.name}
                            description={item.description}
                            image={item.image}
                            deleteCategory={deleteData}
                        />
                    )}
                    showsVerticalScrollIndicator={true}
                />

            </View>


            {/* Boton para abrir el modal */}
            <Pressable
                style={styles.nuevaCategory}
                onPress={() => setModalVisible(!ModalViseble)}
            >
                <Text style={styles.textoBoton}>+</Text>
            </Pressable>


            {/* Modal para registrar categoria */}
            <Modal
                visible={ModalViseble}
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >

                <View style={styles.modalContent}>

                    <View style={styles.Header}>
                        <Text style={styles.titleModal}>
                            CREA UNA NUEVA CATEGORÍA
                        </Text>
                    </View>


                    {/* Formulario */}
                    <View style={styles.contenedorInput}>

                        <Text style={styles.input}>Nombre</Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="Nombre de la categoría"
                            value={name}
                            onChangeText={setName}
                        />


                        <Text style={styles.input}>Frase</Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="Descripción de la categoría"
                            value={description}
                            onChangeText={setDescription}
                        />


                        <Text style={styles.input}>Imagen</Text>

                        <TextInput
                            style={styles.inputs}
                            placeholder="URL de la imagen"
                            value={image}
                            onChangeText={setImage}
                        />

                    </View>


                    {/* Botones del formulario */}
                    <View style={styles.contenedorBotones}>

                        <Pressable
                            style={styles.botones}
                            onPress={cancelar}
                        >
                            <Text style={styles.textoBoton}>Cancelar</Text>
                        </Pressable>


                        <Pressable
                            style={styles.botones2}
                            onPress={saveCategory}
                        >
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
    },

    nuevaCategory: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: '#b72424',
        borderRadius: 90,
        width: 60,
        height: 60,
    },

    textoBoton: {
        color: '#fff',
        fontSize: 30,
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
    },

    botones2: {
        backgroundColor: '#8b3030',
        width: 110,
        padding: 12,
        alignItems: 'center',
        borderRadius: 10,
    },

    input: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#8b3030',
    }

});