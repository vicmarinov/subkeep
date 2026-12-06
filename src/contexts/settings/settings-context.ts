import { createContext } from 'react';
import type { SettingsData } from '../../types/settings';

export interface SettingsContextValue {
    settings: SettingsData,
    setSettings: (updater: (oldSettingsData: SettingsData) => SettingsData) => void;
    clearContext: () => void
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);
export default SettingsContext;