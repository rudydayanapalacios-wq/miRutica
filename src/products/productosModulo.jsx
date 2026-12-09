import React from 'react';
import {StyleSheet, View, Text, Pressable, Modal, TextInput, FlatList , Switch,ScrollView} from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import CardProduct from './components/listProduct';
import { Picker } from '@react-native-picker/picker';

export default function ProductModule() {

    const urlApi = process.env.EXPO_PUBLIC_API_URL;
    const [productList, setProductList] = useState([]);
    const [ModalVisible, setModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [image, setImage] = useState('');
    const [available, setAvailable] = useState(false);
    const [country, setCountry] = useState('');
    const [category, setCategory] = useState('');
    const [countryList, setCountryList] = useState([]);
    const [categoryList, setCategoryList] = useState([]);

//Funcion para listar Paises
    async function fetchCountries() {
    try {
        const response = await axios.get(`${urlApi}/countries`);
        setCountryList(response.data.data);
    } catch (error) {
        console.log('Error al consultar países:', error);
    }
}

///Funcion para listar las categorias
async function fetchCategories() {
    try {
        const response = await axios.get(`${urlApi}/categories`);
        setCategoryList(response.data.data);
    } catch (error) {
        console.log('Error al consultar categorías:', error);
    }
}


    //funcion para listar
    async function fetchData() {
        try {
            const product = await axios.get(`${urlApi}/products`);
            console.log(product);
            setProductList(product.data.data);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        void Promise.resolve().then(fetchData);
        void Promise.resolve().then(fetchCountries);
        void Promise.resolve().then(fetchCategories);
    }, []);

    // Función para eliminar
    async function deleteData(id) {
        try {
            await axios.delete(`${urlApi}/products/${id}`);
            fetchData();
        } catch (error) {
            console.log('Error al eliminar:', error.response.data);
            console.log('Estado:', error.response.status);
        }
    };


    // Función para cancelar
    function cancelar() {
        setName('');
        setDescription('');
        setPrice('');
        setImage('');       
        setAvailable(false);
        setCountry('');
        setCategory('');
        setModalVisible(false);
    }


    // Función para registrar producto
    async function saveProduct() {
        try {
            const data = {
                name: name,
                description: description,
                price: price,
                image: image,
                available: available,
                country: country,
                category: category
            };

            await axios.post(`${urlApi}/products`, data);

            fetchData();
            cancelar();

        } catch (error) {
            console.log('Error al registrar:', error.response.data);
        }
    }


    return (
        <View style={styles.content}>

            <View style={styles.title}>
                <Text style={styles.titleText}>LISTADO DE PRODUCTOS</Text>
            </View>

            {/* Lista de productos */}
            <View style={styles.list}>
               <FlatList
                    style={{ flex: 1 }}
                    data={productList}
                    keyExtractor={(item) => item._id}
                    showsVerticalScrollIndicator={true}
                    renderItem={({item}) => (
                        <CardProduct
                            id={item._id}
                            name={item.name}
                            description={item.description}
                            price={item.price}
                            image={item.image}
                            available={item.available}
                            country={item.country}
                            category={item.category}
                            deleteProduct={deleteData}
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

        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
        >

            <View style={styles.Header}>
                <Text style={styles.titleModal}>
                    CREA UN NUEVO PRODUCTO
                </Text>
            </View>

            <View style={styles.contenedorInput}>

                <Text style={styles.input}>Nombre</Text>
                <TextInput
                    style={styles.inputs}
                    placeholder="Nombre del producto"
                    value={name}
                    onChangeText={setName}
                />

                <Text style={styles.input}>Descripción</Text>
                <TextInput
                    style={styles.inputs}
                    placeholder="Descripción del producto"
                    value={description}
                    onChangeText={setDescription}
                />

                <Text style={styles.input}>Precio</Text>
                <TextInput
                    style={styles.inputs}
                    placeholder="Precio del producto"
                    value={price}
                    onChangeText={setPrice}
                />

                <Text style={styles.input}>Disponible</Text>
                <Switch
                    value={available}
                    onValueChange={setAvailable}
                />

                <Text style={styles.input}>País</Text>

                <Picker
                    selectedValue={country}
                    onValueChange={(itemValue) => setCountry(itemValue)}
                >
                    <Picker.Item label="Seleccione un país" value="" />

                    {countryList.map((item) => (
                        <Picker.Item
                            key={item._id}
                            label={`${item.flag} ${item.name}`}
                            value={item._id}
                        />
                    ))}
                </Picker>




               <Text style={styles.input}>Categoria</Text>

            <Picker
                selectedValue={category}
                onValueChange={(itemValue) => setCategory(itemValue)}
            >
                <Picker.Item label="Seleccione un país" value="" />

                {countryList.map((item) => (
                    <Picker.Item
                        key={item._id}
                        label={`${item.flag} ${item.name}`}
                        value={item._id}
                    />
                ))}
            </Picker>
                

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

                <Pressable style={styles.botones2} onPress={saveProduct}>
                    <Text style={styles.textoBoton}>Aceptar</Text>
                </Pressable>
            </View>

        </ScrollView>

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