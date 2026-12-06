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

    const subscriptionsData = useSubscriptionsData(selectedCategoryName);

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

function useSubscriptionsData (
    selectedCategoryName: string
): SubscriptionBriefData[] | undefined {
    const [
        subscriptionsData,
        setSubscriptionsData
    ] = useState<SubscriptionBriefData[]>();

    useFocusEffect(
        useCallback(() => {
            const filter = {
                categoryName:
                    selectedCategoryName === 'All'
                        ? undefined
                    : selectedCategoryName === 'Other'
                        ? null
                        : selectedCategoryName
            };
    
            const abortController = new AbortController();
    
            subscriptionService
                .getAll(abortController, filter)
                .then(setSubscriptionsData)
                .catch(error => {
                    if (abortController.signal.aborted) {
                        console.log('Subscriptions fetch was aborted.');
                        return;
                    }
    
                    Alert.alert(
                        'Fetch Error',
                        'Failed to fetch subscriptions. Please try again later.'
                    );
    
                    console.error('Subscriptions fetch error:', error);
                });
    
            return () => abortController.abort();
        }, [selectedCategoryName])
    );

    return subscriptionsData;
}