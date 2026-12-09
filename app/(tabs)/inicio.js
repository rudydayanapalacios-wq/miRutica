import { useRouter } from 'expo-router';

import {
    View,
    Text,
    Pressable,
    ScrollView,
    StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const opciones = [
    {
        titulo: 'Usuarios',
        descripcion: 'Administra la información de las personas.',
        icono: 'people-outline',
        ruta: '/(tabs)/usuarios'
    },
    {
        titulo: 'Teléfonos',
        descripcion: 'Consulta y administra los números telefónicos.',
        icono: 'call-outline',
        ruta: '/(tabs)/telefonos'
    },
    {
        titulo: 'Redes sociales',
        descripcion: 'Administra las redes sociales disponibles.',
        icono: 'share-social-outline',
        ruta: '/(tabs)/redes-sociales'
    },
    {
        titulo: 'Perfiles sociales',
        descripcion: 'Gestiona los perfiles de cada usuario.',
        icono: 'person-circle-outline',
        ruta: '/(tabs)/perfiles-sociales'
    },
    {
        titulo: 'Reportes',
        descripcion: 'Genera y consulta tus reportes en PDF.',
        icono: 'document-text-outline',
        ruta: '/(tabs)/reportes'
    }
];

export default function InicioModule() {
    const router = useRouter();

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator={false}
        >
            {/* Encabezado de bienvenida */}
            <View style={styles.encabezado}>
            

                <Text style={styles.titulo}>
                    ¡Bienvenido!
                </Text>

                <Text style={styles.subtitulo}>
                    Nos alegra tenerte aquí. Desde este espacio
                    puedes acceder a las diferentes funciones
                    de tu aplicación.
                </Text>
            </View>

            {/* Accesos a los módulos */}
            <View style={styles.seccion}>
                <Text style={styles.tituloSeccion}>
                    ¿Qué deseas hacer?
                </Text>

                <Text style={styles.descripcionSeccion}>
                    Selecciona el módulo al que deseas ingresar.
                </Text>

                <View style={styles.lista}>
                    {opciones.map((opcion) => (
                        <Pressable
                            key={opcion.titulo}
                            style={({ pressed }) => [
                                styles.tarjeta,
                                pressed && styles.tarjetaPresionada
                            ]}
                            onPress={() => router.push(opcion.ruta)}
                        >
                            <View style={styles.iconoContenedor}>
                                <Ionicons
                                    name={opcion.icono}
                                    size={27}
                                    color="#800020"
                                />
                            </View>

                            <View style={styles.textos}>
                                <Text style={styles.tituloTarjeta}>
                                    {opcion.titulo}
                                </Text>

                                <Text style={styles.descripcionTarjeta}>
                                    {opcion.descripcion}
                                </Text>
                            </View>

                            <Ionicons
                                name="chevron-forward"
                                size={22}
                                color="#800020"
                            />
                        </Pressable>
                    ))}
                </View>
            </View>

            {/* Pie de pantalla */}
            <View style={styles.pie}>
                <Text style={styles.textoPie}>
                    MiRutica · Tu información en un solo lugar.
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF7F8'
    },

    contenido: {
        padding: 22,
        paddingBottom: 35
    },

    encabezado: {
        backgroundColor: '#800020',
        borderRadius: 22,
        padding: 25,
        marginBottom: 30
    },

    etiqueta: {
        color: '#F5C6D0',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginBottom: 15
    },

    titulo: {
        color: '#FFFFFF',
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 12
    },

    subtitulo: {
        color: '#FFFFFF',
        fontSize: 15,
        lineHeight: 23
    },

    seccion: {
        marginBottom: 20
    },

    tituloSeccion: {
        color: '#800020',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 7
    },

    descripcionSeccion: {
        color: '#777777',
        fontSize: 14,
        marginBottom: 20
    },

    lista: {
        gap: 13
    },

    tarjeta: {
        backgroundColor: '#FFFFFF',
        borderRadius: 17,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F0D9DF',
        elevation: 2
    },

    tarjetaPresionada: {
        backgroundColor: '#FCE9EE'
    },

    iconoContenedor: {
        width: 52,
        height: 52,
        borderRadius: 15,
        backgroundColor: '#FCE9EE',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14
    },

    textos: {
        flex: 1
    },

    tituloTarjeta: {
        color: '#800020',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5
    },

    descripcionTarjeta: {
        color: '#777777',
        fontSize: 12,
        lineHeight: 18
    },

    pie: {
        alignItems: 'center',
        marginTop: 15
    },

    textoPie: {
        color: '#A36B7B',
        fontSize: 12
    }
});