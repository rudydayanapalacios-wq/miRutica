import { View, Text, StyleSheet } from 'react-native';
import CountryModule from '../../src/countries/ConuntryModule';

export default function Countries() {
    return (
        <View style={styles.container}>
            <Text>Países</Text>
            <CountryModule />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});