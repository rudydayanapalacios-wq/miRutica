import { StyleSheet, View, Text, Pressable } from 'react-native';

export default function CardUser({
    id,
    nombre,
    fecha_nacimiento,
    edad,
    ciudad,
    deleteUser
}) {
    const eliminarUsuario = () => {
        deleteUser(id);
    };

    return (
        <View style={styles.card}>
            <Text style={styles.label}>Nombre:</Text>
            <Text style={styles.nombre}>{nombre}</Text>

            <Text style={styles.label}>Fecha de nacimiento:</Text>
            <Text>{fecha_nacimiento}</Text>

            <Text style={styles.label}>Edad:</Text>
            <Text>{edad} años</Text>

            <Text style={styles.label}>Ciudad:</Text>
            <Text>{ciudad || 'No especificada'}</Text>

            <Pressable
                style={styles.botonEliminar}
                onPress={eliminarUsuario}
            >
                <Text style={styles.textoEliminar}>Eliminar</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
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
        marginTop: 5
    },

    nombre: {
        fontSize: 18,
        fontWeight: 'bold'
    },

    botonEliminar: {
        backgroundColor: '#b72424',
        borderRadius: 10,
        width: 100,
        marginTop: 12,
        padding: 8,
        alignItems: 'center'
    },

    textoEliminar: {
        color: '#ffffff',
        fontWeight: 'bold'
    }
});