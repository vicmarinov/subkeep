import { supabase } from '../lib/supabase';
import type { Name as CategoryName, CategorySpendings } from '../types/categories';

async function getAllNames (
    abortController: AbortController
): Promise<CategoryName[]> {
    const response = await supabase
        .from('categories')
        .select('name')
        .order('name')
        .abortSignal(abortController.signal);
    
    if (!response.success) {
        throw response.error;
    }

    return response.data.map(({ name }) => name);
}

async function getSpendings (
    abortController: AbortController
): Promise<CategorySpendings[]> {
    const response = await supabase
        .from('subscriptions')
        .select(`
            spendings: price.sum(),
            ...categories(categoryName:name)
        `)
        .abortSignal(abortController.signal);

    if (!response.success) {
        throw response.error;
    }

    return response.data.map(dataItem => ({
        ...dataItem,
        categoryName: dataItem.categoryName ?? 'Other'
    }));
}

const categoryService = {
    getAllNames,
    getSpendings
};

export default categoryService;