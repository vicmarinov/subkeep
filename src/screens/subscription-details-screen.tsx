import { useState, useCallback } from 'react';
import { Text, View, RefreshControl, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import useSettings from '../contexts/settings/use-settings';
import type { SubscriptionsNavigatorScreenProps } from '../types/screen-props';
import Screen from '../components/screen';
import Message from '../components/message';
import CategoryIcon from '../components/category-icon';
import DataList from '../components/data-list';
import Button from '../components/button';
import type { WithCategoryName as SubscriptionData } from '../types/subscriptions';
import subscriptionService from '../services/subscription-service';
import billingReminderService from '../services/billing-reminder-service';
import { formatMoney } from '../utils/money-utils';
import { formatDate, getNextBillingDate } from '../utils/date-utils';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

export default function SubscriptionDetailsScreen (
    { navigation, route }: SubscriptionsNavigatorScreenProps<'SubscriptionDetails'>
) {
    const subscriptionId = route.params.subscriptionId;
    
    const {
        subscriptionData,
        isRefreshing,
        handleRefresh
    } = useSubscriptionData(subscriptionId);

    const { settings } = useSettings();

    if (subscriptionData === null) {
        console.error(`Subscription with ID ${subscriptionId} not found.`);
        Alert.alert(
            'Subscription Not Found',
            'The requested subscription could not be found.'
        );

        navigation.goBack();
        return null;
    }

    if (!subscriptionData) {
        return (
            <Screen>
                <Message text='Loading subscription details...' />
            </Screen>
        );
    }

    const handleEdit = () => {
        return navigation.navigate('SaveSubscription', {
            mode: 'edit',
            subscriptionId
        });
    }

    const handleDelete = () => Alert.alert(
        'Delete Subscription',
        'Are you sure you want to delete this subscription?',
        [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: async () => {
                try {
                    await subscriptionService.remove(subscriptionId);
                    await billingReminderService.cancel(subscriptionId);
                    navigation.goBack();
                } catch (error) {
                    Alert.alert(
                        'Delete Error',
                        'Failed to delete subscription. Please try again later.'
                    );

                    console.error('Subscription delete error:', error);
                }
            }}
        ]
    );

    return (
        <Screen
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                />
            }
            style={styles.screen}
            contentContainerStyle={styles.container}
        >
            <View style={styles.header}>
                <CategoryIcon categoryName={subscriptionData.categoryName} size='large' />
                <Text style={styles.name}>{subscriptionData.name}</Text>
                <Text style={styles.price}>{
                    formatMoney(subscriptionData.price, settings.currency)} / month
                </Text>
            </View>

            <DataList data={{
                'Category': subscriptionData.categoryName ?? 'Other',
                'Next Billing Date': formatDate(
                    getNextBillingDate(subscriptionData['billing_day_of_month'])
                ),
                'Added On': formatDate(new Date(subscriptionData.created_at))
            }} />

            {subscriptionData.notes && (
                <View style={styles.notes}>
                    <Text style={styles.notesLabel}>Notes</Text>
                    <Text style={styles.notesText}>{subscriptionData.notes}</Text>
                </View>
            )}

            <View style={styles.controls}>
                <Button title='Edit' onPress={handleEdit} />
                <Button title='Delete' type='danger' onPress={handleDelete} />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screen: {
        paddingHorizontal: 20
    },
    container: {
        gap: 20
    },
    header: {
        gap: 10,
        alignItems: 'center'
    },
    name: {
        color: colorPalette.blackText,
        fontSize: 30,
        fontWeight: '800'
    },
    price: {
        color: colorPalette.blackText,
        fontSize: 20,
        fontWeight: '600'
    },
    notes: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        borderRadius: 25,
        padding: 20,
        gap: 10
    },
    notesLabel: {
        fontSize: 18,
        color: colorPalette.blackText
    },
    notesText: {
        color: colorPalette.text
    },
    controls: {
        flexDirection: 'row',
        gap: 10
    }
});

function useSubscriptionData (subscriptionId: string) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [
        subscriptionData,
        setSubscriptionData
    ] = useState<SubscriptionData | null>();

    const fetchSubscriptionData = useCallback(async (abortController: AbortController) => {
        try {
            const data = await subscriptionService
                .getById(subscriptionId, abortController);
            
            setSubscriptionData(data);
        } catch (error) {
            if (abortController.signal.aborted) {
                console.log('Subscription fetch was aborted.');
                return;
            }

            Alert.alert(
                'Fetch Error',
                'Failed to fetch subscription. Please try again later.'
            );

            console.error('Subscription fetch error:', error);
        }
    }, [subscriptionId]);

    useFocusEffect(
        useCallback(() => {
            const abortController = new AbortController();
            fetchSubscriptionData(abortController);
            return () => abortController.abort();
        }, [fetchSubscriptionData])
    );

    const handleRefresh = async () => {
        try {
            setIsRefreshing(true);
            await fetchSubscriptionData(new AbortController());
        } finally {
            setIsRefreshing(false);
        }
    }

    return { subscriptionData, isRefreshing, handleRefresh };
}