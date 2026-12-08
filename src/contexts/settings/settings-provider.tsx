import { type ReactNode } from 'react';
import usePersistedState from '../../hooks/use-persisted-state';
import type { SettingsData as Settings } from '../../types/settings';
import SettingsContext, { type SettingsContextValue } from './settings-context';
import currencies from '../../constants/currencies';

export default function SettingsProvider (
    { children }: { children: ReactNode; }
) {
    const defaultValue: Settings = {
        currency: currencies['USD'],
        sendBillingReminders: true
    };

    const [
        settings,
        setSettings
    ] = usePersistedState<Settings>('settings', defaultValue);

    const contextValue: SettingsContextValue = {
        settings,
        setSettings,
        clearContext () {
            setSettings(() => defaultValue);
        }
    };

    return (
        <SettingsContext.Provider value={contextValue}>
            {children}
        </SettingsContext.Provider>
    );
}