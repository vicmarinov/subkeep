import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import useAuth from '../contexts/auth/use-auth';
import MenuNavigator from './menu-navigator';
import SaveSubscriptionScreen from '../screens/save-subscription-screen';
import AuthNavigator from './auth-navigator';
import type { RootNavigatorParamList } from '../types/navigation-params';
import colorPalette from '../constants/color-palette';

const StackNavigator = createNativeStackNavigator<RootNavigatorParamList>();

export default function RootNavigator () {
    const auth = useAuth();
    const isAuth = !!auth.user;

    if (!isAuth) {
        return (
            <AuthNavigator/>
        );
    }

    return (
        <StackNavigator.Navigator screenOptions={{
            headerTitleStyle: { color: colorPalette.blackText },
            headerTransparent: Platform.OS === 'ios',
            headerBackButtonDisplayMode: 'generic'
        }}>
            <StackNavigator.Screen
                name='MenuNavigator'
                component={MenuNavigator}
                options={{ headerShown: false }}
            />
            <StackNavigator.Screen
                name='SaveSubscription'
                component={SaveSubscriptionScreen}
            />
        </StackNavigator.Navigator>
    );
}