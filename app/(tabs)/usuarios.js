import { View, Text ,StyleSheet} from 'react-native';
import UserModule from '../../src/users/UserModule';

export default function Usuarios() {
    return (
        <View style={styles.container}>
            <Text>Usuarios</Text>
            <UserModule />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});