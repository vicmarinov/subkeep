import { useState } from 'react';
import { Text, View, KeyboardAvoidingView, Alert, Platform } from 'react-native';
import { Link, CommonActions } from '@react-navigation/native';
import useAuth from '../../contexts/auth/use-auth';
import zod from 'zod';
import { AuthApiError } from '@supabase/supabase-js';
import authService from '../../services/auth-service';
import type { AuthNavigatorScreenProps } from '../../types/screen-props';
import type { SignupData } from '../../types/auth';
import Screen from '../../components/screen';
import InputField from '../../components/input-field';
import Button from '../../components/button';
import styles from './styles';

export default function SignupScreen (
    { navigation, route }: AuthNavigatorScreenProps<'Signup'>
) {
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [signupData, setSignupData] = useState<SignupData>({
        fullName: '',
        email: '',
        password: '',
        repeatPassword: ''
    });

    const [
        errorMessages,
        setErrorMessages
    ] = useState<Partial<Record<keyof SignupData, string>>>({});

    const auth = useAuth();

    const handleSubmit = async () => {
        if (isSubmitting) {
            return;
        }

        const {
            success,
            data,
            errorMessages

        } = validateSignupData(signupData);

        if (!success) {
            setErrorMessages(errorMessages);
            return;
        }

        setIsSubmitting(true);
        setErrorMessages({});

        try {
            const user = await authService.signUp(data);
            auth.setUser(user);
        } catch (error) {
            if (error instanceof AuthApiError) {
                Alert.alert('Error', error.message);
            } else {
                Alert.alert('Error', 'Failed to sign up. Please try again.');
            }

            console.error('Signup error:', error);
        } finally {
            setIsSubmitting(false);
        }
    }

    const commonTextFieldProps = {
        formData: signupData,
        setFormData: setSignupData,
        errorMessages: errorMessages
    };

    return (
        <Screen>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View>
                    <Text style={styles.heading}>Create Account</Text>
                    <Text style={styles.text}>Start tracking your recurring expenses effortlessly</Text>
                </View>

                <View style={styles.form}>
                    <InputField
                        name='fullName'
                        label='Full Name'
                        {...commonTextFieldProps}
                        textContentType='name'
                        autoCorrect={false}
                    />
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
                        {...commonTextFieldProps}
                        secureTextEntry={true}
                        textContentType='newPassword'
                        autoComplete='new-password'
                        autoCapitalize='none'
                        autoCorrect={false}
                    />
                    <InputField
                        name='repeatPassword'
                        label='Repeat Password'
                        onSubmitEditing={handleSubmit}
                        {...commonTextFieldProps}
                        secureTextEntry={true}
                        textContentType='newPassword'
                        autoComplete='new-password'
                        autoCapitalize='none'
                        autoCorrect={false}
                    />

                    <Button
                        title='Sign Up'
                        type='active'
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                    />
                </View>

                <Text style={styles.text}>Already have an account? <Link action={CommonActions.goBack()} style={styles.link}>Log in</Link></Text>
            </KeyboardAvoidingView>
        </Screen>
    );
}

const signupDataSchema = zod.object({
    fullName: zod
        .string()
        .trim()
        .nonempty('Full name is required.'),
    email: zod
        .email('Please enter a valid email address.'),
    password: zod
        .string()
        .nonempty('Password is required.')
        .min(6, 'Password must be at least 6 characters long.'),
    repeatPassword: zod
        .string()
        .nonempty('Please repeat your password.')
}).refine(data => data.password === data.repeatPassword, {
    path: ['repeatPassword'],
    message: 'Passwords do not match.'
});

type ValidateSignupDataReturnType =
    | {
        success: true;
        data: SignupData;
        errorMessages: null;
    }
    | {
        success: false;
        data: null;
        errorMessages: Partial<Record<keyof SignupData, string>>
    };

function validateSignupData (
    signupData: SignupData
): ValidateSignupDataReturnType {
    const {
        success,
        data,
        error
    } = signupDataSchema.safeParse(signupData);

    if (success) {
        return { success, data, errorMessages: null };
    }

    const errorMessages = Object.fromEntries(
        Object.entries(zod.flattenError(error).fieldErrors)
            .map(([fieldName, fieldErrors]) => [
                fieldName,
                fieldErrors.join(' ')
            ])
    ) as Partial<Record<keyof SignupData, string>>;

    return { success, data: null, errorMessages };
}