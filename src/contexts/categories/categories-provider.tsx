import { type ReactNode, useEffect, useState } from 'react';
import CategoriesContext, { type CategoriesContextType } from './categories-context';
import categoryService from '../../services/category-service';
import { Alert } from 'react-native';

export default function CategoriesProvider (
    { children }: { children: ReactNode; }
) {
    const [
        contextValue,
        setContextValue
    ] = useState<Exclude<CategoriesContextType, undefined>>({
        isLoading: true
    });

    useEffect(() => {
        const abortController = new AbortController();

        categoryService.getAll(abortController)
            .then(categories => setContextValue({ isLoading: false, categories }))
            .catch(error => {
                if (abortController.signal.aborted) {
                    console.log('Categories fetch was aborted.');
                    return;
                }
                
                Alert.alert(
                    'Fetch Error',
                    'Failed to fetch categories. Please try again later.'
                );

                console.error('Categories fetch error:', error);
            });
        
        return () => abortController.abort();
    }, []);

    return (
        <CategoriesContext.Provider value={contextValue}>
            {children}
        </CategoriesContext.Provider>
    );
}