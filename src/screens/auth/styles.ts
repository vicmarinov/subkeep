import { StyleSheet } from 'react-native';
import colorPalette from '../../constants/color-palette';
import shadow from '../../constants/shadow';

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        gap: 20
    },
    header: {
        paddingTop: 40,
        paddingBottom: 20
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
    }
});

export default styles;