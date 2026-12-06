import { useContext } from 'react';
import CategoriesContext from './categories-context';

export default function useCategories () {
    const contextValue = useContext(CategoriesContext);

    if (!contextValue) {
        throw new Error('`useCategories` must be used within a `CategoriesProvider`');
    }

    return contextValue;
}