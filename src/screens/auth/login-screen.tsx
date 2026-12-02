import { useState } from 'react';
import { Text, View, KeyboardAvoidingView, Alert, Platform } from 'react-native';
import { Link } from '@react-navigation/native';
import useAuth from '../../contexts/auth/use-auth';
import zod from 'zod';
import { AuthApiError } from '@supabase/supabase-js';
import authService from '../../services/auth-service';
import type { AuthNavigatorScreenProps } from '../../types/screen-props';
import type { LoginCredentials } from '../../types/auth';
import Screen from '../../components/screen';
import InputField from '../../components/input-field';
import Button from '../../components/button';
import styles from './styles';

export default function LoginScreen (
    { navigation, route }: AuthNavigatorScreenProps<'Login'>
) {
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [credentials, setCredentials] = useState<LoginCredentials>({
        email: '',
        password: ''
    });

    const [
        errorMessages,
        setErrorMessages
    ] = useState<Partial<Record<keyof LoginCredentials, string>>>({});

    const auth = useAuth();

    const handleSubmit = async () => {
        if (isSubmitting) {
            return;
        }
        
        const {
            success,
            data,
            errorMessages
        } = validateCredentials(credentials);

        if (!success) {
            setErrorMessages(errorMessages);
            return;
        }

        setIsSubmitting(true);
        setErrorMessages({});

        try {
            const user = await authService.logIn(data);
            auth.setUser(user);
        } catch (error) {
            if (error instanceof AuthApiError) {
                Alert.alert('Error', error.message);
            } else {
                Alert.alert('Error', 'Failed to log in. Please try again.');
            }

            console.error('Login error:', error);
        } finally {
            setIsSubmitting(false);
        }
    }

    const commonTextFieldProps = {
        formData: credentials,
        setFormData: setCredentials,
        errorMessages: errorMessages
    };

    return (
        <Screen>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View>
                    <Text style={styles.heading}>SubKeep</Text>
                    <Text style={styles.text}>Keep your subscriptions clear and under control.</Text>
                </View>

                <View style={styles.form}>
                    <InputField
                        name='email'
                        label='Email Address'
                        {...commonTextFieldProps}
                        textContentType='emailAddress'
                        keyboardType='email-address'
                        autoCapitalize='none'
                        autoCorrect={false}
                    />
                    <InputField
                        name='password'
                        label='Password'
                        onSubmitEditing={handleSubmit}
                        {...commonTextFieldProps}
                        secureTextEntry={true}
                        textContentType='password'
                        autoComplete='password'
                        autoCapitalize='none'
                        autoCorrect={false}
                    />

                    <Button
                        title='Log In'
                        type='active'
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                    />
                </View>

                <Text style={styles.text}>Don't have an account? <Link screen='Signup' style={styles.link}>Create an account</Link></Text>
            </KeyboardAvoidingView>
        </Screen>
    );
}

const credentialsSchema = zod.object({
    email: zod
        .email('Please enter a valid email address.'),
    password: zod
        .string()
        .nonempty('Password is required.')
        .min(6, 'Password must be at least 6 characters long.')
});

type ValidateCredentialsReturnType =
    | {
        success: true;
        data: LoginCredentials;
        errorMessages: null;
    }
    | {
        success: false;
        data: null;
        errorMessages: Partial<Record<keyof LoginCredentials, string>>
    };

function validateCredentials (
    credentials: LoginCredentials
): ValidateCredentialsReturnType {
    const {
        success,
        data,
        error
    } = credentialsSchema.safeParse(credentials);

    if (success) {
        return { success, data, errorMessages: null };
    }

    const errorMessages = Object.fromEntries(
        Object.entries(zod.flattenError(error).fieldErrors)
            .map(([fieldName, fieldErrors]) => [
                fieldName,
                fieldErrors.join(' ')
            ])
    ) as Partial<Record<keyof LoginCredentials, string>>;

    return { success, data: null, errorMessages };
}