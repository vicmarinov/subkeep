import type { Currency } from '../types/settings';

const currencies: Record<Currency['code'], Currency> = {
    'USD': {
        code: 'USD',
        name: 'US Dollar',
        sign: '$',
        decimalDelimiter: '.',
        isCurrencySignPrefixed: true
    },
    'EUR': {
        code: 'EUR',
        name: 'Euro',
        sign: '€',
        decimalDelimiter: ',',
        isCurrencySignPrefixed: false
    },
    'GBP': {
        code: 'GBP',
        name: 'British Pound',
        sign: '£',
        decimalDelimiter: '.',
        isCurrencySignPrefixed: true
    },
    'JPY': {
        code: 'JPY',
        name: 'Japanese Yen',
        sign: '¥',
        decimalDelimiter: '.',
        isCurrencySignPrefixed: true
    }
};

export default currencies;