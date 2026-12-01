import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './navigation/root-navigator';
import AuthContextProvider from './contexts/auth/auth-provider';
import CategoryNamesProvider from './contexts/categoryNames/category-names-provider';

export default function App () {
    return (
        <SafeAreaProvider>
            <StatusBar />

            <AuthContextProvider>
                <CategoryNamesProvider>
                    <NavigationContainer >
                        <RootNavigator />
                    </NavigationContainer>
                </CategoryNamesProvider>
            </AuthContextProvider>
        </SafeAreaProvider>
    );
}