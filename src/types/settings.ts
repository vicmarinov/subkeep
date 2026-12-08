export type Currency = {
    code: string;
    name: string;
    sign: string;
    isCurrencySignPrefixed: boolean;
    decimalDelimiter: '.' | ',';
};

export type SettingsData = {
    currency: Currency;
    sendBillingReminders: boolean;
};