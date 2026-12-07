import { useState, useCallback } from 'react';
import { Text, View, RefreshControl, Alert, StyleSheet, type LayoutChangeEvent } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { DonutChart } from 'react-native-chart-kit/v2';
import subscriptionService from '../services/subscription-service';
import categoryService from '../services/category-service';
import type { MenuNavigatorScreenProps } from '../types/screen-props';
import type { CategorySpendings } from '../types/categories';
import Screen from '../components/screen';
import Message from '../components/message';
import StatisticCard from '../components/statistic-card';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

export default function OverviewScreen (
    { navigation, route }: MenuNavigatorScreenProps<'OverviewTab'>
) {
    const { statistics, isRefreshing, handleRefresh } = useStatistics();
    const [chartWidth, setChartWidth] = useState<number>(0);

    if (!statistics) {
        return (
            <Message text='Loading...' />
        );
    }

    const handleLayout = (event: LayoutChangeEvent) => {
        const chartContainerWidth = event.nativeEvent.layout.width;
        setChartWidth(chartContainerWidth);
    }

    return (
        <Screen
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                />
            }
            contentContainerStyle={styles.screenContainer}
        >
            <View style={styles.statisticCards}>
                <StatisticCard
                    label='Total Count'
                    value={statistics.totalSubscriptions}
                />
                <StatisticCard
                    label='Monthly'
                    value={statistics.monthlyTotalPrice}
                    valueType='money'
                />
                <StatisticCard
                    label='Yearly'
                    value={statistics.yearlyTotalPrice}
                    valueType='money'
                />
            </View>

            {statistics.totalSubscriptions && statistics.monthlyTotalPrice
                ? (
                    <View style={styles.section}>
                        <Text style={styles.heading}>Spendings by category</Text>
                        <View style={styles.chartContainer} onLayout={handleLayout}>
                            {!!chartWidth && (
                                <DonutChart
                                    data={statistics.spendingsByCategory}
                                    labelKey='categoryName'
                                    valueKey='spendings'
                                    width={chartWidth}
                                    height={chartWidth / 1.618}
                                    theme={{ background: 'transparent'}}
                                />
                            )}
                        </View>
                    </View>
                )
                : (
                    <Message text='No spendings data available.' />
                )
            }
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        paddingHorizontal: 20,
        gap: 20
    },
    statisticCards: {
        flexDirection: 'row',
        gap: 20
    },
    section: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        borderRadius: 15,
        padding: 20
    },
    heading: {
        color: colorPalette.blackText,
        fontSize: 20,
        fontWeight: 'bold',
        paddingBottom: 20
    },
    chartContainer: {
        justifyContent: 'center',
        alignItems: 'center'
    }
});

type Statistics = {
    totalSubscriptions: number;
    monthlyTotalPrice: number;
    yearlyTotalPrice: number;
    spendingsByCategory: CategorySpendings[];
};

function useStatistics () {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [statistics, setStatistics] = useState<Statistics>();

    const fetchStatistics = useCallback(async (abortController: AbortController) => {
        try {
            const [
                totalSubscriptions,
                monthlyTotalPrice,
                spendingsByCategory
            ] = await Promise.all([
                subscriptionService.getTotalCount(abortController),
                subscriptionService.getTotalPrice(abortController),
                categoryService.getSpendings(abortController)
            ]);

            setStatistics({
                totalSubscriptions,
                monthlyTotalPrice,
                yearlyTotalPrice: monthlyTotalPrice * 12,
                spendingsByCategory
            });
        } catch (error) {
            if (abortController.signal.aborted) {
                console.log('Statistics fetch was aborted.');
                return;
            }

            Alert.alert(
                'Fetch Error',
                'Failed to fetch statistics. Please try again later.'
            );

            console.error('Statistics fetch error:', error);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            const abortController = new AbortController();
            fetchStatistics(abortController);
            return () => abortController.abort();
        }, [fetchStatistics])
    );

    const handleRefresh = async () => {
        try {
            setIsRefreshing(true);
            await fetchStatistics(new AbortController());
        } finally {
            setIsRefreshing(false);
        }
    }

    return { statistics, isRefreshing, handleRefresh };
}