import { Text, Pressable, type PressableProps, StyleSheet } from 'react-native';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

interface ButtonProps extends Omit<PressableProps, 'children'> {
    type?: 'regular' | 'active' | 'danger';
    title: string | number;
}

export default function Button ({
    type = 'regular',
    title,
    style,
    ...pressableProps
}: ButtonProps) {
    return (
        <Pressable
            style={state => [
                styles.button,
                type === 'active' && styles.active,
                type === 'danger' && styles.danger,
                state.pressed && styles.pressed,
                typeof style === 'function' ? style(state) : style
            ]}
            {...pressableProps}
        >
            <Text style={[
                styles.buttonText,
                type === 'active' && styles.activeText,
                type === 'danger' && styles.dangerText
            ]}>{title}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingHorizontal: 40,
        paddingVertical: 15,
        flexGrow: 1,
        borderRadius: 15,
        boxShadow: [shadow],

        backgroundColor: colorPalette.lightest,
    },
    buttonText: {
        fontSize: 18,
        textAlign: 'center',

        color: colorPalette.accent
    },

    active: {
        backgroundColor: colorPalette.accent
    },
    activeText: {
        color: colorPalette.lightest
    },

    danger: {
        backgroundColor: colorPalette.dangerBackground
    },
    dangerText: {
        color: colorPalette.danger
    },

    pressed: {
        opacity: 0.8
    }
});