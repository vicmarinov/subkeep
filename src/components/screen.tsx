import { useContext, type ReactNode, type ReactElement } from 'react';
import { ScrollView, FlatList, RefreshControl, StyleSheet, Platform } from 'react-native';
import type { ScrollViewProps, FlatListProps, ViewStyle, StyleProp } from 'react-native';
import { KeyboardAwareScrollView, KeyboardAvoidingView } from 'react-native-keyboard-controller';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderHeightContext } from '@react-navigation/elements';
import { NavigationContext } from '@react-navigation/native';

import colorPalette from '../constants/color-palette';

const Screen = Object.assign(ScrollableScreen, {
    NonScrollable: NonScrollableScreen,
    FlatList: FlatListScreen
});

export default Screen;

interface ScrollableScreenProps {
    children?: ReactNode;
    style?: StyleProp<ViewStyle>;
    contentContainerStyle?: StyleProp<ViewStyle>;
    refreshControl?: ReactElement;
}

function ScrollableScreen ({
    children, style, contentContainerStyle, refreshControl
}: ScrollableScreenProps) {
    const androidPaddings = useAndroidPaddings();

    return (
        <KeyboardAwareScrollView
            refreshControl={refreshControl}
            contentInsetAdjustmentBehavior='automatic'
            style={[styles.screen, styles.screenView, style]}
            contentContainerStyle={[androidPaddings, contentContainerStyle]}
        >
            {children}
        </KeyboardAwareScrollView>
    );
}

interface NonScrollableScreenProps {
    children?: ReactNode;
    style?: StyleProp<ViewStyle>;
    contentContainerStyle?: StyleProp<ViewStyle>;
    refreshControl?: ReactElement;
}

function NonScrollableScreen ({
    children, style, contentContainerStyle
}: NonScrollableScreenProps) {
    const androidPaddings = useAndroidPaddings();

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.screen, styles.screenView]}
        >
            <ScrollView
                scrollEnabled={false}
                contentInsetAdjustmentBehavior='automatic'
                style={[styles.screenView, style]}
                contentContainerStyle={[
                    styles.screenView,
                    androidPaddings,
                    contentContainerStyle
                ]}
            >
                {children}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

interface FlatListScreenProps<T> extends Omit<
    FlatListProps<T>,
    | 'contentInsetAdjustmentBehavior'
    | 'ListHeaderComponent'
    | 'stickyHeaderIndices'
    | 'refreshControl'
    | 'renderScrollComponent'
> {
    header?: ReactElement;
    stickyHeader?: boolean;
}

function FlatListScreen<T> ({
    header,
    stickyHeader,
    refreshing,
    onRefresh,
    style,
    contentContainerStyle,
    ...flatListProps
}: FlatListScreenProps<T>) {
    const androidPaddings = useAndroidPaddings();
    const isStickyHeader = !!header && stickyHeader;

    const refreshControl = onRefresh ? (
        <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
        />
    ) : undefined;

    const createKeyboardAwareScrollView = (props: ScrollViewProps) => (        
        <KeyboardAwareScrollView
            {...props}
            refreshControl={refreshControl}
        />
    );

    return (
        <FlatList
            contentInsetAdjustmentBehavior='automatic'
            style={[styles.screen, style]}
            contentContainerStyle={[androidPaddings, contentContainerStyle]}
            ListHeaderComponent={header}
            stickyHeaderIndices={isStickyHeader ? [0] : undefined}
            renderScrollComponent={createKeyboardAwareScrollView}
            {...flatListProps}
        />
    );
}

const styles = StyleSheet.create({
    screen: {
        backgroundColor: colorPalette.background
    },
    screenView: {
        flex: 1
    }
});

function useAndroidPaddings (): ViewStyle | undefined {
    const safeAreaInsets = useSafeAreaInsets();
    const navigationHeaderHeight = useContext(HeaderHeightContext) ?? 0;

    let navigation = useContext(NavigationContext);
    while (navigation && navigation.getState().type !== 'tab') {
        navigation = navigation.getParent();
    }
    const isInsideBottomTabNavigator = !!navigation;

    const ANDROID_BOTTOM_TAB_HEIGHT = 80;
    const PADDING_AFTER_HEADER = 20;

    if (Platform.OS !== 'android') {
        return undefined;
    }

    return {
        paddingTop: navigationHeaderHeight > 0
            ? PADDING_AFTER_HEADER
            : safeAreaInsets.top,
        paddingBottom: safeAreaInsets.bottom + (
            isInsideBottomTabNavigator ? ANDROID_BOTTOM_TAB_HEIGHT : 0
        ),
        paddingHorizontal: Math.max(safeAreaInsets.left, safeAreaInsets.right),
    };
}