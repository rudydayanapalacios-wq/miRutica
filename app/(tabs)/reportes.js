import { View, StyleSheet } from 'react-native';
import ReportModule from '../../src/reports/ReportModule';

export default function Reportes() {
    return (
        <View style={styles.container}>
            <ReportModule />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});