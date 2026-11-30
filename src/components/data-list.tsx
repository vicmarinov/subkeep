import { Text, View, FlatList, StyleSheet } from 'react-native';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

type FieldValue = string | number;

interface DataListProps {
    data: Record<string, FieldValue>;
}

export default function DataList ({ data }: DataListProps) {
    return (
        <FlatList
            scrollEnabled={false}
            
            data={Object.entries(data)}
            keyExtractor={([key, value]) => key}
            renderItem={
                ({
                    item: [key, value]
                }) => <DataField label={key} value={value} />
            }
            ItemSeparatorComponent={FieldSeparator}

            style={styles.list}
        />
    );
}

interface DataFieldProps {
    label: string;
    value: FieldValue;
}

function DataField ({ label, value }: DataFieldProps) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
        </View>
    );
}

function FieldSeparator () {
    return (
        <View style={styles.separator} />
    );
}

const styles = StyleSheet.create({
    list: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        borderRadius: 25
    },
    field: {
        flexDirection: 'row',
        justifyContent: 'space-between',

        paddingVertical: 15,
        paddingHorizontal: 20
    },
    label: {
        color: colorPalette.blackText,
        fontSize: 18
    },
    value: {
        color: colorPalette.text,
        fontSize: 18
    },
    separator: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colorPalette.text,
        marginHorizontal: 20
    }
});