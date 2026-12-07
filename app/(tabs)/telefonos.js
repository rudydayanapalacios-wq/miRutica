import { View, StyleSheet } from 'react-native';
import PhoneModule from '../../src/phones/PhoneModule';

export default function Telefonos() {
    return (
        <View style={styles.container}>
            <PhoneModule />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});