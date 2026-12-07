import { useState, useCallback } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import useCategories from '../contexts/categories/use-categories';
import type { SubscriptionsNavigatorScreenProps } from '../types/screen-props';
import type { Brief as SubscriptionBriefData } from '../types/subscriptions';
import subscriptionService from '../services/subscription-service';
import Screen from '../components/screen';
import Chips from '../components/chips';
import SubscriptionCard from '../components/subscription-card';
import Message from '../components/message';

export default function SubscriptionsListScreen (
    { navigation, route }: SubscriptionsNavigatorScreenProps<'SubscriptionsList'>
) {
    const {
        isLoading: categoriesAreLoading,
        categories
    } = useCategories();
    
    const [selectedCategoryName, setSelectedCategoryName] = useState('All');

    const {
        subscriptionsData,
        isRefreshing,
        handleRefresh
    } = useSubscriptionsData(selectedCategoryName);

    return (
        <Screen.FlatList
            header={!categoriesAreLoading ? (
                <Chips
                    data={[
                        'All',
                        ...categories.map(category => category.name),
                        'Other'
                    ]}
                    keyExtractor={item => item}
                    valueExtractor={item => item}
                    selectedValue={selectedCategoryName}
                    setSelectedValue={setSelectedCategoryName}
                />
            ) : undefined}

            data={subscriptionsData}
            keyExtractor={item => item.id}
            renderItem={({ item }) => <SubscriptionCard data={item} />}

            ListEmptyComponent={
                <Message text={
                    !subscriptionsData
                        ? 'Loading...'
                    : selectedCategoryName === 'All'
                        ? 'No subscriptions found.'
                        : `No subscriptions found for category "${selectedCategoryName}".`
                } />
            }

            refreshing={isRefreshing}
            onRefresh={handleRefresh}

            contentContainerStyle={styles.subscriptionsContainer}
            style={styles.screen}
        />
    );
}

const styles = StyleSheet.create({
    screen: {
        paddingHorizontal: 20
    },
    subscriptionsContainer: {
        gap: 15
    }
});

function useSubscriptionsData (selectedCategoryName: string) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [
        subscriptionsData,
        setSubscriptionsData
    ] = useState<SubscriptionBriefData[]>();

    const fetchSubscriptionsData = useCallback(async (abortController: AbortController) => {
        const filter = {
            categoryName:
                selectedCategoryName === 'All'
                    ? undefined
                : selectedCategoryName === 'Other'
                    ? null
                    : selectedCategoryName
        };

        try {
            const data = await subscriptionService
                .getAll(abortController, filter);
            
            setSubscriptionsData(data);
        } catch (error) {
            if (abortController.signal.aborted) {
                console.log('Subscriptions fetch was aborted.');
                return;
            }

            Alert.alert(
                'Fetch Error',
                'Failed to fetch subscriptions. Please try again later.'
            );

            console.error('Subscriptions fetch error:', error);
        }
    }, [selectedCategoryName]);

    useFocusEffect(
        useCallback(() => {
            const abortController = new AbortController();
            fetchSubscriptionsData(abortController);
            return () => abortController.abort();
        }, [fetchSubscriptionsData])
    );

    const handleRefresh = async () => {
        try {
            setIsRefreshing(true);
            await fetchSubscriptionsData(new AbortController());
        } finally {
            setIsRefreshing(false);
        }
    }

    return { subscriptionsData, isRefreshing, handleRefresh };
}