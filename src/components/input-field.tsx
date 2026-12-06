import { type Dispatch, type SetStateAction } from 'react';
import { Text, View, TextInput, type TextInputProps, StyleSheet } from 'react-native';
import Chips, { type ChipsProps } from './chips';
import colorPalette from '../constants/color-palette';

const InputField = Object.assign(TextInputField, {
    Chips: ChipsInputField
});

export default InputField;

interface TextInputFieldProps<T extends Record<keyof T, string>> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    name: keyof T;
    label: string;
    formData: T;
    setFormData: Dispatch<SetStateAction<T>>;
    errorMessages: Partial<Record<keyof T, string>>;
};

function TextInputField<T extends Record<keyof T, string>> ({
    name,
    label,
    formData,
    setFormData,
    errorMessages,
    style,
    ...textInputProps
}: TextInputFieldProps<T>) {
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

interface ChipsInputFieldProps<
    T extends Record<keyof T, string>,
    I
> extends Omit<ChipsProps<I, string>, 'data' | 'selectedValue' | 'setSelectedValue'> {
    name: keyof T;
    label: string;
    formData: T;
    setFormData: Dispatch<SetStateAction<T>>;
    chipsData: readonly I[];
    errorMessages: Partial<Record<keyof T, string>>;
};

function ChipsInputField<T extends Record<keyof T, string>, I> ({
    name,
    label,
    formData,
    setFormData,
    chipsData,
    errorMessages,
    ...chipsInputProps
    
}: ChipsInputFieldProps<T, I>) {
    const handleSelect = (newSelectedValue: string) => setFormData(
        formData => ({ ...formData, [name]: newSelectedValue })
    );

    const selectedValue = formData[name];
    const errorMessage = errorMessages[name];

    return (
        <View style={styles.field}>
            <Text style={[styles.label, errorMessage && styles.labelWithError]}>
                {label}
            </Text>

            <Chips
                data={chipsData}
                selectedValue={selectedValue}
                setSelectedValue={handleSelect}
                {...chipsInputProps}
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