import { View, Text ,StyleSheet} from 'react-native';
import CategoryModule from '../../src/category/categoryModule';

export default function Categorias() {
    return (
        <View style={styles.container}>
            <Text>Categorías</Text>
            <CategoryModule />
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
    }
});
