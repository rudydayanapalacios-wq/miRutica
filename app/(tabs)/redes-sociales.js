import { View, StyleSheet } from 'react-native';
import SocialNetworkModule from '../../src/socialNetworks/SocialNetworkModule';

export default function RedesSociales() {
    return (
        <View style={styles.container}>
            <SocialNetworkModule />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
