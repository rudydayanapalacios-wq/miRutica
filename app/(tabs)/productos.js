import { View, Text } from 'react-native';
import ProductosModulo from '../../src/products/productosModulo';

export default function Productos() {
    return (
    <View style={{ flex: 1 }}>
            <Text>Productos</Text>
            <ProductosModulo />
        </View>
    );
}