import { StyleSheet, View, Text, Image, Pressable } from 'react-native';

export default function CardCountry({ id, name, code, flag, image, deleteCountry }) {

    const deleteDta = () => {
        deleteCountry(id);
    };

    return (
        <View>
            <View style={styles.card}>
                <View style={styles.containerInfo}>

                    <View style={styles.textInfo}>
                        <Text style={styles.label}>Nombre del Pais:</Text>

                        <Text style={styles.title}>{name}</Text>

                        <Text style={styles.description}>{code}</Text>

                        <Text style={styles.flag}>{flag}</Text>


                    </View>

                    <Image
                        source={{ uri: image }}
                        style={styles.image}
                    />

                </View>

                <Pressable onPress={deleteDta}>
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