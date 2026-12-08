import { useState } from 'react';
import { Text, View, Switch, Pressable, StyleSheet, Alert } from 'react-native';
import useAuth from '../contexts/auth/use-auth';
import useSettings from '../contexts/settings/use-settings';
import authService from '../services/auth-service';
import billingReminderService from '../services/billing-reminder-service';
import type { MenuNavigatorScreenProps } from '../types/screen-props';
import type { Currency } from '../types/settings';
import Screen from '../components/screen';
import Chips from '../components/chips';
import Icon from '../components/icon';
import currencies from '../constants/currencies';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

export default function SettingsScreen (
    { navigation, route }: MenuNavigatorScreenProps<'SettingsTab'>
) {
    const auth = useAuth();

    const fullName = auth.user?.user_metadata.full_name;
    const email = auth.user?.email;

    const {
        settings,
        setSettings,
        clearContext: clearSettingsContext
    } = useSettings();

    const [isToggling, setIsToggling] = useState(false);

    const handleCurrencySelection = (selectedName: Currency['name']) => {
        const selectedCurrency = Object.values(currencies)
            .find(currency => currency.name == selectedName)!;
        
        setSettings(settings => ({
            ...settings,
            currency: selectedCurrency
        }))
    }

    const handleSendBillingRemindersToggle = async (sendBillingReminders: boolean) => {
        try {
            setIsToggling(true);
            const action = sendBillingReminders ? 'scheduleAll' : 'cancelAll';
            await billingReminderService[action]()

            setSettings(settings => ({ ...settings, sendBillingReminders }));
        } catch (error) {
            Alert.alert(
                'Error',
                'An error occurred while toggling the "Send Billing Reminders" setting. Please try again.'
            );

            console.error('Toggling `sendBillingReminders` setting error:', error);
        } finally {
            setIsToggling(false);
        }
    }

    const handleLogout = () => {
        authService.logOut();
        clearSettingsContext();
        auth.clearContext();
    }

    return (
        <Screen contentContainerStyle={styles.screenContainer}>
            <View style={styles.card}>
                <Text style={styles.fullName}>{fullName}</Text>
                <Text style={styles.email}>{email}</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.heading}>Currency</Text>
                <Chips
                    data={Object.values(currencies)}
                    keyExtractor={currency => currency.code}
                    valueExtractor={currency => currency.name}
                    selectedValue={settings.currency.name}
                    setSelectedValue={handleCurrencySelection}
                />
            </View>

            <View style={styles.card}>
                <Text style={styles.heading}>Notifications</Text>
                <View style={styles.inputField}>
                    <Text style={styles.text}>Send Billing Reminders</Text>
                    <Switch
                        value={settings.sendBillingReminders}
                        onValueChange={handleSendBillingRemindersToggle}
                        disabled={isToggling}
                    />
                </View>
            </View>

            <Pressable
                style={[styles.card, styles.logoutContainer]}
                onPress={handleLogout}
            >
                <Text style={styles.logoutText}>Log Out</Text>
                <Icon
                    iosName='rectangle.portrait.and.arrow.right'
                    androidName='logout'
                    color={colorPalette.danger}
                />
            </Pressable>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        paddingHorizontal: 20,
        gap: 20
    },
    card: {
        backgroundColor: colorPalette.lightest,
        boxShadow: [shadow],
        borderRadius: 15,
        padding: 20
    },
    fullName: {
        color: colorPalette.blackText,
        fontSize: 20,
        fontWeight: 'bold'
    },
    email: {
        color: colorPalette.text,
        fontSize: 18
    },
    heading: {
        color: colorPalette.blackText,
        fontWeight: 'bold'
    },
    text: {
        color: colorPalette.text
    },
    inputField: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    logoutContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    logoutText: {
        color: colorPalette.danger,
        fontWeight: 'bold'
    }
});