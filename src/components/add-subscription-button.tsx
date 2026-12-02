import { Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from './icon';

export default function AddSubscriptionButton () {
    const navigation = useNavigation();

    const handlePress = () => navigation
        .navigate('SaveSubscription', { mode: 'create' });

    return (
        <Pressable onPress={handlePress}>
            <Icon iosName='plus' androidName='add' />
        </Pressable>
    );
}