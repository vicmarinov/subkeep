import { useEffect } from 'react';
import { StatusBar, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/root-navigator';
import AuthContextProvider from './contexts/auth/auth-provider';
import SettingsProvider from './contexts/settings/settings-provider';
import CategoryNamesProvider from './contexts/categoryNames/category-names-provider';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false
    })
});

export default function App () {
    useEffect(() => {
        if (Platform.OS !== 'android') {
            return;
        }

        Notifications.setNotificationChannelAsync('default', {
            name: 'Billing Reminders',
            importance: Notifications.AndroidImportance.HIGH
        });
    }, []);

    return (
        <SafeAreaProvider>
            <StatusBar />

            <AuthContextProvider>
                <SettingsProvider>
                    <CategoryNamesProvider>
                        <NavigationContainer >
                            <RootNavigator />
                        </NavigationContainer>
                    </CategoryNamesProvider>
                </SettingsProvider>
            </AuthContextProvider>
        </SafeAreaProvider>
    );
}