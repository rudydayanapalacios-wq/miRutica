import { useState } from 'react';

import {
    Text,
    View,
    TextInput,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    Modal,
    Platform
} from 'react-native';

import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthSession } from '../../providers/AuthContext';

// ALERTA PERSONALIZADA
function AlertaPersonalizada({ visible, titulo, mensaje, onClose }) {

    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>

                <View style={styles.modalContainer}>

                    <View style={styles.modalIcon}>
                        <Text style={styles.modalIconText}>!</Text>
                    </View>

                    <Text style={styles.modalTitle}>
                        {titulo}
                    </Text>

                    <Text style={styles.modalMessage}>
                        {mensaje}
                    </Text>

                    <Pressable
                        style={styles.modalButton}
                        onPress={onClose}
                    >
                        <Text style={styles.modalButtonText}>
                            ACEPTAR
                        </Text>
                    </Pressable>

                </View>

            </View>
        </Modal>
    );
}

export default function LoginPage() {

    const { setIsSession } = AuthSession();

    const [pantalla, setPantalla] = useState('login');

    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [codigo, setCodigo] = useState('');

    const [cargando, setCargando] = useState(false);

    const [alerta, setAlerta] = useState({
        visible: false,
        titulo: '',
        mensaje: ''
    });

    const urlAuth = process.env.EXPO_PUBLIC_AUTH_URL;

    // MOSTRAR ALERTA
    const mostrarAlerta = (titulo, mensaje) => {
        setAlerta({
            visible: true,
            titulo,
            mensaje
        });
    };

    // CERRAR ALERTA
    const cerrarAlerta = () => {
        setAlerta({
            visible: false,
            titulo: '',
            mensaje: ''
        });
    };

    // INICIAR SESIÓN
    const iniciarSesion = async () => {

        if (!correo.trim() || !password) {
            mostrarAlerta(
                'Atención',
                'Ingresa tu correo y contraseña.'
            );
            return;
        }

        try {
            setCargando(true);

            const respuesta = await axios.post(
                `${urlAuth}/login`,
                {
                    correo: correo.trim(),
                    password
                }
            );

            const { token, usuario } = respuesta.data;

            await AsyncStorage.setItem(
                '@session',
                JSON.stringify({ token, usuario })
            );

            setIsSession(true);

        } catch (error) {

            const mensaje =
                error.response?.data?.error ||
                'No fue posible conectar con el servidor.';

            mostrarAlerta('Error al iniciar sesión', mensaje);

        } finally {
            setCargando(false);
        }
    };

    const iniciarSesionSocial = async (proveedor) => {
        if (!urlAuth) {
            mostrarAlerta(
                'Error de configuración',
                'No está configurada la URL del servicio de autenticación.'
            );
            return;
        }

        try {
            setCargando(true);

            const resultado = await WebBrowser.openAuthSessionAsync(
                `${urlAuth}/${proveedor}`,
                Linking.createURL('oauth')
            );

            if (resultado.type !== 'success' || !resultado.url) {
                return;
            }

            const parametros = Linking.parse(resultado.url).queryParams;

            if (typeof parametros?.codigo === 'string' && Platform.OS === 'web') {
                router.replace({
                    pathname: '/oauth',
                    params: { codigo: parametros.codigo }
                });
            } else if (typeof parametros?.error === 'string') {
                mostrarAlerta('Error de autenticación', parametros.error);
            }
        } catch (error) {
            mostrarAlerta(
                'Error de autenticación',
                error.message || 'No fue posible iniciar sesión con este proveedor.'
            );
        } finally {
            setCargando(false);
        }
    };

    // REGISTRAR USUARIO
    const registrarUsuario = async () => {

        if (!nombre.trim() || !correo.trim() || !password) {
            mostrarAlerta(
                'Atención',
                'Completa todos los campos.'
            );
            return;
        }

        try {
            setCargando(true);

            const respuesta = await axios.post(
                `${urlAuth}/registro`,
                {
                    nombre: nombre.trim(),
                    correo: correo.trim(),
                    password
                }
            );

            mostrarAlerta(
                'Registro exitoso',
                'Te enviamos un código de verificación a tu correo electrónico.'
            );

            setPantalla('verificar');

        } catch (error) {

            const mensaje =
                error.response?.data?.error ||
                'No fue posible completar el registro.';

            mostrarAlerta('Error en el registro', mensaje);

        } finally {
            setCargando(false);
        }
    };

    // VERIFICAR CORREO
    const verificarCorreo = async () => {

        if (!correo.trim() || !codigo.trim()) {
            mostrarAlerta(
                'Atención',
                'Ingresa el código que recibiste en tu correo.'
            );
            return;
        }

        try {
            setCargando(true);

            await axios.post(
                `${urlAuth}/verificar-correo`,
                {
                    correo: correo.trim(),
                    codigo: codigo.trim()
                }
            );

            mostrarAlerta(
                'Correo verificado',
                'Tu cuenta está activa. Ya puedes iniciar sesión.'
            );

            setNombre('');
            setPassword('');
            setCodigo('');
            setPantalla('login');

        } catch (error) {

            const mensaje =
                error.response?.data?.error ||
                'No fue posible verificar el correo.';

            mostrarAlerta('Error de verificación', mensaje);

        } finally {
            setCargando(false);
        }
    };

    // REENVIAR CÓDIGO
    const reenviarCodigo = async () => {

        try {
            setCargando(true);

            const respuesta = await axios.post(
                `${urlAuth}/reenviar-codigo`,
                {
                    correo: correo.trim()
                }
            );

            mostrarAlerta(
                'Código enviado',
                respuesta.data.mensaje
            );

        } catch (error) {

            const mensaje =
                error.response?.data?.error ||
                'No fue posible reenviar el código.';

            mostrarAlerta('Atención', mensaje);

        } finally {
            setCargando(false);
        }
    };

    // PANTALLA DE INICIO DE SESIÓN
    if (pantalla === 'login') {

        return (
            <View style={styles.container}>

                <Text style={styles.title}>SISI</Text>

                <Text style={styles.subtitle}>
                    Inicio de sesión
                </Text>

                <View style={styles.formGroup}>

                    <Text style={styles.label}>
                        Correo electrónico
                    </Text>

                    <TextInput
                        style={styles.TextInputs}
                        placeholder="Ingrese su correo"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={correo}
                        onChangeText={setCorreo}
                    />

                </View>

                <View style={styles.formGroup}>

                    <Text style={styles.label}>
                        Contraseña
                    </Text>

                    <TextInput
                        style={styles.TextInputs}
                        placeholder="Ingrese su contraseña"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                </View>

                <Pressable
                    style={styles.btn}
                    onPress={iniciarSesion}
                    disabled={cargando}
                >
                    {cargando ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.textBtn}>
                            ACCEDER
                        </Text>
                    )}
                </Pressable>

                <Text style={styles.socialDivider}>O continúa con</Text>

                <Pressable
                    style={[styles.socialButton, styles.googleButton]}
                    onPress={() => iniciarSesionSocial('google')}
                    disabled={cargando}
                >
                    <Text style={[styles.socialButtonText, styles.googleText]}>
                        Continuar con Google
                    </Text>
                </Pressable>

                <Pressable
                    style={[styles.socialButton, styles.facebookButton]}
                    onPress={() => iniciarSesionSocial('facebook')}
                    disabled={cargando}
                >
                    <Text style={styles.socialButtonText}>
                        Continuar con Facebook
                    </Text>
                </Pressable>

                <View style={styles.registerContainer}>

                    <Text style={styles.registerText}>
                        ¿No tienes una cuenta?
                    </Text>

                    <Pressable
                        onPress={() => setPantalla('registro')}
                    >
                        <Text style={styles.registerLink}>
                            Regístrate aquí
                        </Text>
                    </Pressable>

                </View>

                <AlertaPersonalizada
                    visible={alerta.visible}
                    titulo={alerta.titulo}
                    mensaje={alerta.mensaje}
                    onClose={cerrarAlerta}
                />

            </View>
        );
    }

    // PANTALLA DE REGISTRO
    if (pantalla === 'registro') {

        return (
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
            >

                <Text style={styles.title}>SISI</Text>

                <Text style={styles.subtitle}>
                    Crear una cuenta
                </Text>

                <View style={styles.formGroup}>

                    <Text style={styles.label}>
                        Nombre completo
                    </Text>

                    <TextInput
                        style={styles.TextInputs}
                        placeholder="Ingrese su nombre"
                        value={nombre}
                        onChangeText={setNombre}
                    />

                </View>

                <View style={styles.formGroup}>

                    <Text style={styles.label}>
                        Correo electrónico
                    </Text>

                    <TextInput
                        style={styles.TextInputs}
                        placeholder="Ingrese su correo"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={correo}
                        onChangeText={setCorreo}
                    />

                </View>

                <View style={styles.formGroup}>

                    <Text style={styles.label}>
                        Contraseña
                    </Text>

                    <TextInput
                        style={styles.TextInputs}
                        placeholder="Mínimo 8 caracteres"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                </View>

                <Pressable
                    style={styles.btn}
                    onPress={registrarUsuario}
                    disabled={cargando}
                >
                    {cargando ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.textBtn}>
                            REGISTRARSE
                        </Text>
                    )}
                </Pressable>

                <View style={styles.registerContainer}>

                    <Text style={styles.registerText}>
                        ¿Ya tienes una cuenta?
                    </Text>

                    <Pressable
                        onPress={() => setPantalla('login')}
                    >
                        <Text style={styles.registerLink}>
                            Inicia sesión
                        </Text>
                    </Pressable>

                </View>

                <AlertaPersonalizada
                    visible={alerta.visible}
                    titulo={alerta.titulo}
                    mensaje={alerta.mensaje}
                    onClose={cerrarAlerta}
                />

            </ScrollView>
        );
    }

    // PANTALLA DE VERIFICACIÓN
    return (

        <View style={styles.container}>

            <Text style={styles.title}>SISI</Text>

            <Text style={styles.subtitle}>
                Verificación del correo
            </Text>

            <Text style={styles.infoText}>
                Hemos enviado un código de seis dígitos a:
            </Text>

            <Text style={styles.emailText}>
                {correo}
            </Text>

            <View style={styles.formGroup}>

                <Text style={styles.label}>
                    Código de verificación
                </Text>

                <TextInput
                    style={styles.TextInputs}
                    placeholder="Ingrese los seis dígitos"
                    keyboardType="numeric"
                    maxLength={6}
                    value={codigo}
                    onChangeText={setCodigo}
                />

            </View>

            <Pressable
                style={styles.btn}
                onPress={verificarCorreo}
                disabled={cargando}
            >
                {cargando ? (
                    <ActivityIndicator color="#ffffff" />
                ) : (
                    <Text style={styles.textBtn}>
                        VERIFICAR CORREO
                    </Text>
                )}
            </Pressable>

            <Pressable
                onPress={reenviarCodigo}
                disabled={cargando}
            >
                <Text style={styles.resendLink}>
                    ¿No recibiste el código? Reenviar
                </Text>
            </Pressable>

            <AlertaPersonalizada
                visible={alerta.visible}
                titulo={alerta.titulo}
                mensaje={alerta.mensaje}
                onClose={cerrarAlerta}
            />

        </View>
    );
}

// ESTILOS
const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff7f7'
    },

    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff7f7'
    },

    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#800020'
    },

    subtitle: {
        fontSize: 18,
        marginBottom: 30,
        color: '#555555'
    },

    formGroup: {
        marginBottom: 15
    },

    label: {
        marginBottom: 5,
        color: '#800020',
        fontWeight: 'bold'
    },

    TextInputs: {
        borderWidth: 1,
        borderColor: '#d9aaaa',
        height: 45,
        width: 300,
        borderRadius: 8,
        paddingLeft: 10,
        backgroundColor: '#ffffff'
    },

    btn: {
        backgroundColor: '#800020',
        padding: 12,
        width: 300,
        borderRadius: 8,
        marginTop: 10,
        alignItems: 'center'
    },

    textBtn: {
        color: '#ffffff',
        fontWeight: 'bold'
    },

    socialDivider: {
        color: '#777777',
        fontSize: 13,
        marginTop: 16,
        marginBottom: 8
    },

    socialButton: {
        width: 300,
        minHeight: 44,
        borderRadius: 8,
        marginTop: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },

    googleButton: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#d9aaaa'
    },

    facebookButton: {
        backgroundColor: '#1877f2'
    },

    socialButtonText: {
        color: '#ffffff',
        fontWeight: 'bold'
    },

    googleText: {
        color: '#333333'
    },

    registerContainer: {
        flexDirection: 'row',
        marginTop: 25,
        alignItems: 'center',
        gap: 5
    },

    registerText: {
        color: '#555555',
        fontSize: 14
    },

    registerLink: {
        color: '#800020',
        fontWeight: 'bold',
        fontSize: 14
    },

    infoText: {
        color: '#555555',
        textAlign: 'center',
        marginBottom: 10
    },

    emailText: {
        color: '#800020',
        fontWeight: 'bold',
        marginBottom: 25
    },

    resendLink: {
        color: '#800020',
        fontWeight: 'bold',
        marginTop: 20
    },

    // ESTILOS DE LA ALERTA PERSONALIZADA
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25
    },

    modalContainer: {
        width: '100%',
        maxWidth: 350,
        backgroundColor: '#ffffff',
        borderRadius: 18,
        padding: 25,
        alignItems: 'center',
        elevation: 8
    },

    modalIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#fff0f2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15
    },

    modalIconText: {
        color: '#800020',
        fontSize: 30,
        fontWeight: 'bold'
    },

    modalTitle: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#800020',
        marginBottom: 12,
        textAlign: 'center'
    },

    modalMessage: {
        fontSize: 15,
        color: '#555555',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 22
    },

    modalButton: {
        backgroundColor: '#800020',
        width: '100%',
        padding: 13,
        borderRadius: 10,
        alignItems: 'center'
    },

    modalButtonText: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 14
    }

});