import { useState, useEffect, useLayoutEffect } from 'react';
import { View, KeyboardAvoidingView, StyleSheet, Alert, Platform } from 'react-native';
import zod from 'zod';
import useCategories from '../contexts/categories/use-categories';
import type { RootNavigatorScreenProps } from '../types/screen-props';
import type { Create as SubscriptionCreateData } from '../types/subscriptions';
import type { Data as CategoryData } from '../types/categories';
import subscriptionService from '../services/subscription-service';
import billingReminderService from '../services/billing-reminder-service';
import Screen from '../components/screen';
import InputField from '../components/input-field';
import Message from '../components/message';
import Button from '../components/button';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

type SaveFormData = {
    name: string;
    categoryName: string;
    price: string;
    billingDayOfMonth: string;
    notes: string;
};

export default function SaveSubscriptionScreen (
    { navigation, route }: RootNavigatorScreenProps<'SaveSubscription'>
) {
    const mode = route.params.mode;
    const subscriptionId = mode === 'edit'
        ? route.params.subscriptionId
        : null;
    
    const { categories, isLoading: categoriesAreLoading } = useCategories();
    
    useLayoutEffect(() => {
        navigation.setOptions({
            title: mode === 'create'
                ? 'Add Subscription'
            : mode === 'edit'
                ? 'Edit Subscription'
                : 'Save Subscription'
        });
    
    }, [navigation, mode]);
    
    const [isLoaded, setIsLoaded] = useState(mode === 'create');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [subscriptionData, setSubscriptionData] = useState<SaveFormData>({
        name: '',
        categoryName: 'Other',
        price: '',
        billingDayOfMonth: '',
        notes: ''
    });

    useEffect(() => {
        if (mode === 'create' || subscriptionId === null) {
            return;
        }

        const abortController = new AbortController();

        subscriptionService
            .getById(subscriptionId, abortController)
            .then(data => {
                if (data === null) {
                    Alert.alert(
                        'Subscription Not Found',
                        'The requested subscription could not be found.'
                    );

                    return navigation.goBack();
                }

                setSubscriptionData({
                    name: data.name,
                    categoryName: data.categoryName ?? 'Other',
                    price: String(data.price),
                    billingDayOfMonth: String(data.billing_day_of_month),
                    notes: data.notes ?? ''
                });

                setIsLoaded(true);
            })
            .catch(error => {
                if (abortController.signal.aborted) {
                    console.log('Subscription fetch was aborted.');
                    return;
                }
                
                Alert.alert(
                    'Fetch Error',
                    'Failed to fetch subscription. Please try again later.'
                );

                console.error('Subscription fetch error:', error);
                return navigation.goBack();
            })

        return () => abortController.abort();
    }, [mode, subscriptionId, navigation]);

    const [
        errorMessages,
        setErrorMessages
    ] = useState<Partial<Record<keyof SaveFormData, string>>>({});

    if (!isLoaded || categoriesAreLoading) {
        return (
            <Screen>
                <Message text={`Loading ${mode} form...`} />
            </Screen>
        );
    }

    const handleSubmit = async () => {
        if (isSubmitting) {
            return;
        }

        const {
            success,
            data,
            errorMessages
        } = validateSaveFormData(subscriptionData, categories);

        if (!success) {
            setErrorMessages(errorMessages);
            return;
        }

        setIsSubmitting(true);
        setErrorMessages({})

        try {
            let savedSubscriptionId = subscriptionId;

            if (mode === 'edit' && subscriptionId !== null) {
                await subscriptionService.update({ ...data, id: subscriptionId });
            } else {
                savedSubscriptionId = await subscriptionService.create(data);
            }

            await billingReminderService.schedule(
                savedSubscriptionId!,
                data.name,
                data.billing_day_of_month
            );

            navigation.goBack();
        } catch (error) {
            const action = mode === 'edit' ? 'edit' : 'create';
            Alert.alert('Error', `Failed to ${action}. Please try again.`);
            console.error(`Subscription ${action} error:`, error);
        } finally {
            setIsSubmitting(false);
        }
    }

    const commonInputFieldProps = {
        formData: subscriptionData,
        setFormData: setSubscriptionData,
        errorMessages
    };

    return (
        <Screen contentContainerStyle={styles.screenContainer}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.form}>
                    <InputField
                        name='name'
                        label='Service Name'
                        {...commonInputFieldProps}
                    />
                    <InputField.Chips
                        name='categoryName'
                        label='Category'
                        chipsData={[{ name: 'Other', id: null }, ...categories]}
                        keyExtractor={category => String(category.id)}
                        valueExtractor={category => category.name}
                        {...commonInputFieldProps}
                    />
                    <InputField
                        name='price'
                        label='Price'
                        {...commonInputFieldProps}
                        keyboardType='decimal-pad'
                    />
                    <InputField
                        name='billingDayOfMonth'
                        label='Billing Day of Month'
                        {...commonInputFieldProps}
                        keyboardType='number-pad'
                    />
                    <InputField
                        name='notes'
                        label='Notes'
                        onSubmitEditing={handleSubmit}
                        {...commonInputFieldProps}
                    />
                    
                    <Button
                        title={
                            mode === 'create'
                                ? 'Add Subscription'
                            : mode === 'edit'
                                ? 'Save Changes'
                                : 'Save Subscription'
                        }
                        type='active'
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                    />
                </View>
            </KeyboardAvoidingView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        paddingHorizontal: 20
    },
    form: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        padding: 20,
        borderRadius: 20,
        gap: 15
    }
});

const createSaveFormSchema = (categories: CategoryData[]) => zod.object({
    name: zod
        .string()
        .trim()
        .nonempty('Name is required.'),
    categoryName: zod
        .string(),
    price: zod
        .string()
        .trim()
        .nonempty('Price is required.')
        .transform(value => value.replaceAll(',', '.'))
        .pipe(
            zod.coerce
                .number<string>('Price must be a number.')
                .nonnegative('Price cannot be negative.')
        ),
    billingDayOfMonth: zod
        .string()
        .trim()
        .nonempty('Billing day of month is required.')
        .pipe(
            zod.coerce
                .number<string>('Billing day of month must be a number.')
                .int('Billing day of month must be a whole number.')
                .min(1, 'Billing day of month must be between 1 and 31.')
                .max(31, 'Billing day of month must be between 1 and 31.')
        ),
    notes: zod
        .string()
        .trim()
        .max(500, 'Notes must be at most 500 characters long.')
        .nullish()
        .transform(value => value === '' ? null : value)
}).transform(({ billingDayOfMonth, ...restData }) => ({
    billing_day_of_month: billingDayOfMonth,
    ...restData
})).transform(({ categoryName, ...restData }) => ({
    category_id: categoryName === 'Other'
        ? null
        : categories
            .find(category => category.name === categoryName)?.id,
    ...restData
}));

type ValidateSaveFormDataReturnType =
    | {
        success: true;
        data: SubscriptionCreateData
        errorMessages: null;
    }
    | {
        success: false;
        data: null;
        errorMessages: Partial<Record<keyof SaveFormData, string>>
    };

function validateSaveFormData (
    saveFormData: SaveFormData,
    categories: CategoryData[]
): ValidateSaveFormDataReturnType {
    const saveFormSchema = createSaveFormSchema(categories);

    const {
        success,
        data,
        error
    } = saveFormSchema.safeParse(saveFormData);

    if (success) {
        return { success, data, errorMessages: null };
    }

    const errorMessages = Object.fromEntries(
        Object.entries(zod.flattenError(error).fieldErrors)
            .map(([fieldName, fieldErrors]) => ([
                fieldName,
                fieldErrors.join(' ')
            ]))
    ) as Partial<Record<keyof SaveFormData, string>>;

    return { success, data: null, errorMessages };
}