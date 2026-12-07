import { StyleSheet, View, Text, Image, Pressable } from 'react-native';

export default function CardProduct({ id, name, description, price, image, available, country, category, deleteProduct }) {
   const deleteData = () => {
    deleteProduct(id);
};


    return (
        <View>
            <View style={styles.card}>
                <View style={styles.containerInfo}>

                    <View style={styles.textInfo}>
                        <Text style={styles.label}>Nombre del Producto:</Text>

                        <Text style={styles.title}>{name}</Text>

                        <Text style={styles.description}>{description}</Text>

                        <Text style={styles.price}>${price.toFixed(2)}</Text>

                        <Text style={styles.available}>{available ? 'Disponible' : 'No disponible'}</Text>

                        <Text style={styles.country}>País: {country.name}</Text>

                        <Text style={styles.category}>Categoría: {category.name}</Text>

                    </View>

                    <Image
                        source={{ uri: image }}
                        style={styles.image}
                    />

                </View>

                <Pressable onPress={deleteData}>
                    <Text style={styles.delete}>Eliminar</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({

    card: {
        padding: 12,
        backgroundColor: '#ffffff',
        marginTop: 8,
        marginBottom: 8,
        marginHorizontal: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f1dada',
        borderLeftWidth: 4,
        borderLeftColor: '#b72424',
        elevation: 2,
    },

    containerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    textInfo: {
        flex: 1,
        marginRight: 10,
    },

    label: {
        fontSize: 12,
        color: '#815858',
    },

    image: {
        width: 75,
        height: 75,
        borderRadius: 10,
    },

    title: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#8b3030',
        marginBottom: 5,
    },

    description: {
        fontSize: 13,
        color: '#815858',
        marginBottom: 8,
    },

    delete: {
        color: '#ffffff',
        backgroundColor: '#b72424',
        paddingVertical: 7,
        paddingHorizontal: 16,
        borderRadius: 8,
        textAlign: 'center',
        fontWeight: 'bold',
        alignSelf: 'flex-end',
        overflow: 'hidden',
    },
    flag: {
    fontSize: 13,
    color: '#815858',
    marginBottom: 5,
    },

});