import { Text, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import useSettings from '../contexts/settings/use-settings';
import type { Brief as SubscriptionBriefData } from '../types/subscriptions';
import CategoryIcon from './category-icon';
import { formatMoney } from '../utils/money-utils';
import colorPalette from '../constants/color-palette';
import shadow from '../constants/shadow';

export default function SubscriptionCard (
    { data }: { data: SubscriptionBriefData; }
) {
    const navigation = useNavigation();
    const { settings } = useSettings();
    
    const handleCardPress = () => navigation.navigate('SubscriptionDetails', {
        subscriptionId: data.id
    });

    return (
        <Pressable style={styles.card} onPress={handleCardPress}>
            <CategoryIcon categoryName={data.categoryName} />
            <Text style={[styles.text, styles.name]}>{data.name}</Text>
            <Text style={styles.text}>{
                formatMoney(data.price, settings.currency)
            }</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 20,

        backgroundColor: colorPalette.lightest,
        overflow: 'hidden',
        borderRadius: 25,
        padding: 15,
        paddingRight: 25,
        boxShadow: [shadow]
    },
    text: {
        fontSize: 20,
        color: colorPalette.blackText
    },
    name: {
        flexGrow: 1,
        color: colorPalette.blackText,
        fontWeight: '500'
    }
});