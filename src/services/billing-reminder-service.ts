import * as Notifications from 'expo-notifications';
import { supabase } from '../lib/supabase';
import type { BillingReminderData } from '../types/subscriptions';

const NOTIFICATION_TYPE = 'billing-reminder';

const getBillingReminderId = (
    subscriptionId: BillingReminderData['id']
) => `${NOTIFICATION_TYPE}:${subscriptionId}`;

async function schedule (
    subscriptionData: BillingReminderData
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

    await cancel(subscriptionData.id);

    await Notifications.scheduleNotificationAsync({
        identifier: getBillingReminderId(subscriptionData.id),
        content: {
            title: 'Upcoming payment',
            body: `${subscriptionData.name} is due today.`,
            data: {
                subscriptionId: subscriptionData.id,
                type: NOTIFICATION_TYPE
            }
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
            day: subscriptionData.billing_day_of_month,
            hour: 9,
            minute: 0
        }
    });
}

async function cancel (
    subscriptionId: BillingReminderData['id']
): Promise<void> {
    const billingReminderId = getBillingReminderId(subscriptionId);
    await Notifications.cancelScheduledNotificationAsync(billingReminderId);
}

async function scheduleAll (): Promise<void> {
    const response = await supabase
        .from('subscriptions')
        .select('id, name, billing_day_of_month');
    
    if (!response.success) {
        throw response.error;
    }

    const subscriptions = response.data;

    await Promise.all(
        subscriptions.map(data => schedule(data))
    );
}

async function cancelAll (): Promise < void> {
    const scheduledNotifications = await Notifications
        .getAllScheduledNotificationsAsync();
    
    const billingReminders = scheduledNotifications.filter(
        notification => notification.content.data?.type === NOTIFICATION_TYPE
    );

    
    await Promise.all(
        billingReminders.map(
            notification => Notifications
                .cancelScheduledNotificationAsync(notification.identifier)
        )
    );
}

const billingReminderService = {
    schedule,
    cancel,
    scheduleAll,
    cancelAll
};

export default billingReminderService;