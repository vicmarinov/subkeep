import type { Currency } from '../types/settings';

export function formatMoney (amount: number, currency: Currency): string {
    const amountString = amount
        .toFixed(2)
        .replaceAll(/[.,]/g, currency.decimalDelimiter);

    const result = [
        amountString,
        currency.sign
    ];

    if (currency.isCurrencySignPrefixed) {
        result.reverse();
    }

    return result.join(' ');
}