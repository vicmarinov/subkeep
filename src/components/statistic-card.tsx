import { Text, View, StyleSheet } from 'react-native';
import useSettings from '../contexts/settings/use-settings';
import { formatMoney } from '../utils/money-utils';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

interface StatisticCardProps {
    label: string;
    value: number;
    valueType?: 'number' | 'money'
};

export default function StatisticCard ({
    label,
    value,
    valueType = 'number'
}: StatisticCardProps) {
    const { settings } = useSettings();

    return (
        <View style={styles.card}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{
                valueType === 'money'
                    ? formatMoney(value, settings.currency)
                    : value
            }</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        flexGrow: 1,
        padding: 10,
        gap: 5,
        borderRadius: 15
    },
    label: {
        color: colorPalette.text,
        textTransform: 'uppercase'
    },
    value: {
        color: colorPalette.blackText,
        fontSize: 20,
        fontWeight: 'bold'
    }
});