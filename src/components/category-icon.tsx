import { View, StyleSheet } from 'react-native';
import Icon from './icon';
import categoryIcons from '../constants/category-icons';

interface CategoryIconProps {
    categoryName: string | null;
    size?: 'normal' | 'large'
}

export default function CategoryIcon ({
    categoryName,
    size = 'normal'
}: CategoryIconProps) {
    const iconData = categoryIcons[categoryName ?? 'Other'];

    return (
        <View style={[
            styles.container,
            size === 'large' ? styles.containerLarge : styles.containerNormal,
            { backgroundColor: iconData.backgroundColor }
        ]}>
            <Icon
                iosName={iconData.ios}
                androidName={iconData.android}
                color={iconData.color}
                size={size === 'large' ? 60 : 30}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    containerNormal: {
        height: 55,
        borderRadius: 10
    },
    containerLarge: {
        height: 85,
        borderRadius: 20
    }
});