import { StyleSheet } from 'react-native';
import colorPalette from '../../constants/color-palette';
import shadow from '../../constants/shadow';

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        gap: 20
    },
    heading: {
        color: colorPalette.blackText,
        textAlign: 'center',
        fontSize: 35,
        fontWeight: 'bold'
    },
    text: {
        color: colorPalette.text,
        textAlign: 'center',
        fontSize: 16
    },
    link: {
        color: colorPalette.accent
    },
    form: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        padding: 20,
        borderRadius: 20,
        gap: 15
    },
    field: {
        gap: 5
    },
    label: {
        color: colorPalette.text,
        fontSize: 16,
        fontWeight: '500'
    },
    labelWithError: {
        color: colorPalette.danger
    },
    input: {
        backgroundColor: colorPalette.inputBackground,
        color: colorPalette.text,
        fontSize: 18,
        padding: 15,
        borderRadius: 15
    },
    inputWithError: {
        color: colorPalette.danger,
        backgroundColor: colorPalette.dangerBackground,
        borderColor: colorPalette.danger,
        borderWidth: 1
    },
    errorMessage: {
        color: colorPalette.danger
    }
});

export default styles;