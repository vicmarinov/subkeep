import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/login-screen';
import SignupScreen from '../screens/auth/signup-screen';
import type { AuthNavigatorParamList } from '../types/navigation-params';
import colorPalette from '../constants/color-palette';

const StackNavigator = createNativeStackNavigator<AuthNavigatorParamList>();

export default function AuthNavigator () {
    return (
        <StackNavigator.Navigator screenOptions={{
            headerLargeTitleEnabled: true,
            headerTitleStyle: { color: colorPalette.blackText },
            headerTransparent: Platform.OS === 'ios'
        }}>
            <StackNavigator.Screen
                name='Login'
                component={LoginScreen}
            />
            <StackNavigator.Screen
                name='Signup'
                component={SignupScreen}
            />
        </StackNavigator.Navigator>
    );
}