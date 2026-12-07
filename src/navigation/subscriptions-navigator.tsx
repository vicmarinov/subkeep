import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SubscriptionsListScreen from '../screens/subscriptions-list-screen';
import SubscriptionDetailsScreen from '../screens/subscription-details-screen';
import type { SubscriptionsNavigatorParamList } from '../types/navigation-params';
import colorPalette from '../constants/color-palette';
import AddSubscriptionButton from '../components/add-subscription-button';

const StackNavigator = createNativeStackNavigator<SubscriptionsNavigatorParamList>();

export default function SubscriptionsNavigator () {
    return (
        <StackNavigator.Navigator screenOptions={{
            headerTitleStyle: { color: colorPalette.blackText },
            headerTransparent: Platform.OS === 'ios'
        }}>
            <StackNavigator.Screen
                name='SubscriptionsList'
                component={SubscriptionsListScreen}
                options={{
                    title: 'Subscriptions',
                    headerLargeTitleEnabled: true,
                    headerRight: () => (
                        <AddSubscriptionButton />
                    )
                }}
            />
            <StackNavigator.Screen
                name='SubscriptionDetails'
                component={SubscriptionDetailsScreen}
                options={{
                    title: 'Details',
                    headerBackButtonDisplayMode: 'generic'
                }}
            />
        </StackNavigator.Navigator>
    );
}