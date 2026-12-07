import { View, StyleSheet } from 'react-native';
import SocialProfileModule from '../../src/socialProfiles/SocialProfileModule';

export default function PerfilesSociales() {
    return (
        <View style={styles.container}>
            <SocialProfileModule />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});