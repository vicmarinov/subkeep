import { type Dispatch, type SetStateAction } from 'react';
import { Text, View, TextInput, type TextInputProps, StyleSheet } from 'react-native';
import colorPalette from '../constants/color-palette';

interface InputFieldProps<T extends Record<keyof T, string>> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    name: keyof T;
    label: string;
    formData: T;
    setFormData: Dispatch<SetStateAction<T>>;
    errorMessages: Partial<Record<keyof T, string>>;
};

export default function InputField<T extends Record<keyof T, string>> ({
    name,
    label,
    formData,
    setFormData,
    errorMessages,
    style,
    ...textInputProps
}: InputFieldProps<T>) {
    const handleChangeText = (newValue: string) => setFormData(
        formData => ({ ...formData, [name]: newValue })
    );

    const value = formData[name];
    const errorMessage = errorMessages[name];

    return (
        <View style={styles.field}>
            <Text style={[styles.label, errorMessage && styles.labelWithError]}>
                {label}
            </Text>

            <TextInput
                value={value}
                onChangeText={handleChangeText}
                style={[
                    styles.input,
                    errorMessage && styles.inputWithError,
                    style
                ]}
                {...textInputProps}
            />

            {errorMessage && (
                <Text style={styles.errorMessage}>{errorMessage}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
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