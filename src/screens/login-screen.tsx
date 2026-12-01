import { useState } from 'react';
import { Text, View, TextInput, KeyboardAvoidingView, Alert, StyleSheet, Platform } from 'react-native';
import { Link } from '@react-navigation/native';
import useAuth from '../contexts/auth/use-auth';
import zod from 'zod';
import { AuthApiError } from '@supabase/supabase-js';
import authService from '../services/auth-service';
import type { AuthNavigatorScreenProps } from '../types/screen-props';
import type { Credentials } from '../types/auth';
import Screen from '../components/screen';
import Button from '../components/button';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

export default function LoginScreen (
    { navigation, route }: AuthNavigatorScreenProps<'Login'>
) {
    const [credentials, setCredentials] = useState<Credentials>({
        email: '',
        password: ''
    });

    const [
        errorMessages,
        setErrorMessages
    ] = useState<Partial<Record<keyof Credentials, string>>>({});

    const auth = useAuth();

    const handleSubmit = async () => {
        const result = validateCredentials(credentials);

        if (!result.success) {
            setErrorMessages(result.errorMessages);
            return;
        }

        setErrorMessages({});

        try {
            const user = await authService.logIn(credentials);
            auth.setUser(user);
        } catch (error) {
            if (error instanceof AuthApiError) {
                Alert.alert('Error', error.message);
            } else {
                Alert.alert('Error', 'Failed to log in. Please try again.');
            }

            console.error('Login error:', error);
        }
    }

    return (
        <Screen.NonScrollable>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View>
                    <Text style={styles.heading}>SubKeep</Text>
                    <Text style={styles.text}>Keep your subscriptions clear and under control.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.field}>
                        <Text style={[
                            styles.label,
                            errorMessages.email && styles.labelWithError
                        ]}>
                            Email Address
                        </Text>
                        <TextInput
                            style={[
                                styles.input,
                                errorMessages.email && styles.inputWithError
                            ]}
                            keyboardType='email-address'
                            autoCapitalize='none'
                            autoCorrect={false}
                            value={credentials.email}
                            onChangeText={
                                email => setCredentials(
                                    credentials => ({ ...credentials, email })
                                )
                            }
                        />
                        {errorMessages.email && (
                            <Text style={styles.errorMessage}>
                                {errorMessages.email}
                            </Text>
                        )}
                    </View>
                    <View style={styles.field}>
                        <Text style={[
                            styles.label,
                            errorMessages.password && styles.labelWithError
                        ]}>
                            Password
                        </Text>
                        <TextInput
                            style={[
                                styles.input,
                                errorMessages.password && styles.inputWithError
                            ]}
                            
                            secureTextEntry={true}
                            textContentType='password'
                            autoComplete='password'
                            autoCapitalize='none'
                            autoCorrect={false}

                            value={credentials.password}
                            onChangeText={
                                password => setCredentials(
                                    credentials => ({ ...credentials, password })
                                )
                            }
                            onSubmitEditing={handleSubmit}
                        />
                        {errorMessages.password && (
                            <Text style={styles.errorMessage}>
                                {errorMessages.password}
                            </Text>
                        )}
                    </View>
                    <Button title='Log In' type='active' onPress={handleSubmit} />
                </View>

                <Text style={styles.text}>Don't have an account? <Link screen='Signup' style={styles.link}>Create an account</Link></Text>
            </KeyboardAvoidingView>
        </Screen.NonScrollable>
    );
}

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

type validateCredentialsReturnType =
    | {
        success: true;
        data: Credentials;
    }
    | {
        success: false;
        errorMessages: Record<keyof Credentials, string>
    };

function validateCredentials (
    credentials: Credentials
): validateCredentialsReturnType {
    const credentialsSchema = zod.object({
        email: zod
            .email('Please enter a valid email address.'),
        password: zod
            .string()
            .nonempty('Password is required.')
            .min(6, 'Password must be at least 6 characters long.')
    });

    const {
        success,
        data,
        error
    } = credentialsSchema.safeParse(credentials);

    if (success) {
        return { success, data };
    }

    const errorMessages = Object.fromEntries(
        Object.entries(zod.flattenError(error).fieldErrors)
            .map(([fieldName, fieldErrors]) => [
                fieldName,
                fieldErrors.join(' ')
            ])
    ) as Record<keyof Credentials, string>;

    return { success, errorMessages };
}