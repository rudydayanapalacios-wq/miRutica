import {
    StyleSheet,
    View,
    Text,
    Pressable
} from 'react-native';

export default function CardUser({
    id,
    nombre,
    fecha_nacimiento,
    edad,
    ciudad,
    deleteUser
}) {

    function formatearFecha(fecha) {

        if (!fecha) return 'No especificada';

        const partes = fecha.split('-');

        if (partes.length !== 3) return fecha;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;

    }

    return (

        <View style={styles.card}>

            <View style={styles.encabezado}>

                <View style={styles.avatar}>
                    <Text style={styles.letra}>
                        {nombre?.charAt(0).toUpperCase() || '?'}
                    </Text>
                </View>

                <View style={styles.informacionPrincipal}>

                    <Text style={styles.nombre}>
                        {nombre}
                    </Text>

                    <Text style={styles.identificador}>
                        Persona #{id}
                    </Text>

                </View>

            </View>

            <View style={styles.separador} />

            <View style={styles.dato}>

                <Text style={styles.etiqueta}>
                    Fecha de nacimiento
                </Text>

                <Text style={styles.valor}>
                    {formatearFecha(fecha_nacimiento)}
                </Text>

            </View>

            <View style={styles.dato}>

                <Text style={styles.etiqueta}>
                    Edad
                </Text>

                <Text style={styles.valor}>
                    {edad} años
                </Text>

            </View>

            <View style={styles.dato}>

                <Text style={styles.etiqueta}>
                    Ciudad
                </Text>

                <Text style={styles.valor}>
                    {ciudad || 'No especificada'}
                </Text>

            </View>

            <Pressable
                style={styles.botonEliminar}
                onPress={() => deleteUser(id)}
            >

                <Text style={styles.textoEliminar}>
                    Eliminar persona
                </Text>

            </Pressable>

        </View>

    );

}

const styles = StyleSheet.create({

    card: {
        backgroundColor: '#ffffff',
        borderRadius: 17,
        padding: 18,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#f0dfe3',
        elevation: 2
    },

    encabezado: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    avatar: {
        width: 48,
        height: 48,
        borderRadius: 25,
        backgroundColor: '#f5e1e6',
        justifyContent: 'center',
        alignItems: 'center'
    },

    letra: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#852d42'
    },

    informacionPrincipal: {
        marginLeft: 13,
        flex: 1
    },

    nombre: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#49343b'
    },

    identificador: {
        fontSize: 12,
        color: '#999',
        marginTop: 3
    },

    separador: {
        height: 1,
        backgroundColor: '#f0e5e8',
        marginVertical: 15
    },

    dato: {
        marginBottom: 12
    },

    etiqueta: {
        color: '#999',
        fontSize: 12,
        marginBottom: 4
    },

    valor: {
        color: '#49343b',
        fontSize: 14,
        fontWeight: '600'
    },

    botonEliminar: {
        marginTop: 8,
        borderWidth: 1,
        borderColor: '#e6bfc8',
        borderRadius: 9,
        padding: 10,
        alignItems: 'center'
    },

    textoEliminar: {
        color: '#a52b42',
        fontWeight: 'bold',
        fontSize: 13
    }

});