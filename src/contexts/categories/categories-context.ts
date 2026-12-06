import { createContext } from 'react';
import type { Data as CategoryData } from '../../types/categories';

export type CategoriesContextType =
    | {
        isLoading: true;
        categories?: undefined;
    }
    | {
        isLoading: false;
        categories: CategoryData[];
    }
    | undefined;

const CategoriesContext = createContext<CategoriesContextType>(undefined);

export default CategoriesContext;