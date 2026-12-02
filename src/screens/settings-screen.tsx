import { Text } from 'react-native';
import useAuth from '../contexts/auth/use-auth';
import authService from '../services/auth-service';
import type { MenuNavigatorScreenProps } from '../types/screen-props';
import Screen from '../components/screen';
import Button from '../components/button';

export default function SettingsScreen (
    { navigation, route }: MenuNavigatorScreenProps<'SettingsTab'>
) {
    const auth = useAuth();

    return (
        <Screen>
            <Text>Settings Screen</Text>
            <Text>User: {auth.user?.email}</Text>
            <Button title='Log Out' onPress={() => {
                authService.logOut();
                auth.clearContext();
            }} />
        </Screen>
    );
}