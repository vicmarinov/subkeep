import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootNavigatorParamList = {
    MenuNavigator: NavigatorScreenParams<MenuNavigatorParamList>;
    SaveSubscription:
        | { mode: 'create'; }
        | { mode: 'edit'; subscriptionId: string; };
};

export type AuthNavigatorParamList = {
    Login: undefined;
    Signup: undefined;
};

export type MenuNavigatorParamList = {
    OverviewTab: undefined;
    SubscriptionsTab: NavigatorScreenParams<SubscriptionsNavigatorParamList>;
    SettingsTab: undefined;
};

export type SubscriptionsNavigatorParamList = {
    SubscriptionsList: undefined;
    SubscriptionDetails: {
        subscriptionId: string;
    };
};

declare global {
    namespace ReactNavigation {
        interface RootParamList extends
            RootNavigatorParamList,
            AuthNavigatorParamList,
            MenuNavigatorParamList,
            SubscriptionsNavigatorParamList { }
    }
}