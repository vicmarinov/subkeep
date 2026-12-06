import * as Notifications from 'expo-notifications';
import type { Id as SubscriptionId } from '../types/subscriptions';

const NOTIFICATION_TYPE = 'billing-reminder';

const getBillingReminderId = (
    subscriptionId: SubscriptionId
) => `${NOTIFICATION_TYPE}:${subscriptionId}`;

async function schedule (
    subscriptionId: SubscriptionId,
    subscriptionName: string,
    billingDayOfMonth: number
): Promise<void> {
    const permissions = await Notifications.getPermissionsAsync();

    if (!permissions.granted) {
        if (!permissions.canAskAgain) {
            return;
        }

        const requestedPermissions = await Notifications
            .requestPermissionsAsync();
        
        if (!requestedPermissions.granted) {
            return;
        }
    }

    await cancel(subscriptionId);

    await Notifications.scheduleNotificationAsync({
        identifier: getBillingReminderId(subscriptionId),
        content: {
            title: 'Upcoming payment',
            body: `${subscriptionName} is due today.`,
            data: {
                subscriptionId,
                type: NOTIFICATION_TYPE
            }
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
            day: billingDayOfMonth,
            hour: 9,
            minute: 0
        }
    });
}

async function cancel (subscriptionId: SubscriptionId): Promise<void> {
    const billingReminderId = getBillingReminderId(subscriptionId);
    await Notifications.cancelScheduledNotificationAsync(billingReminderId);
}

const billingReminderService = {
    schedule,
    cancel
};

export default billingReminderService;