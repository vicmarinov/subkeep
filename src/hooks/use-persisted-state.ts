import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function usePersistedState<T> (
    storageName: string,
    defaultValue: T
) {
    const [state, setState] = useState(defaultValue);

    useEffect(() => {
        AsyncStorage
            .getItem(storageName)
            .then(storageValue => {
                if (storageValue === null) {
                    return;
                }

                const storageState = JSON.parse(storageValue);
                setState(storageState);
            })
            .catch(error => {
                console.error(`Retrieving persisted state for ${storageName} error:`, error);
            });
    }, [storageName]);

    const setPersistedState = async (
        updater: (oldState: T) => T
    ) => {
        try {
            const newState = updater(state);
            
            setState(newState);
            await AsyncStorage.setItem(storageName, JSON.stringify(newState));
        } catch (error) {
            console.error(`Persisting state for ${storageName} error:`, error);
        }
    }

    return [state, setPersistedState] as const;
}