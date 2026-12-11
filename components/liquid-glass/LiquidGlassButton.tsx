import React, { type ReactNode } from 'react'
import { Pressable, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

import { Theme } from '@lib/theme/ThemeManager'

import { LiquidGlassSurface, type LiquidGlassVariant } from './LiquidGlassSurface'

type LiquidGlassButtonProps = {
    onPress?: () => void
    disabled?: boolean
    children?: ReactNode
    label?: string
    variant?: LiquidGlassVariant
    radius?: number
    style?: StyleProp<ViewStyle>
    contentStyle?: StyleProp<ViewStyle>
    textStyle?: StyleProp<TextStyle>
    accentColor?: string
    accentBorder?: boolean
    accessibilityLabel?: string
}

const SPRING_CONFIG = { damping: 14, stiffness: 320, mass: 0.7 }

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
    onPress,
    disabled = false,
    children,
    label,
    variant = 'clear',
    radius = 999,
    style,
    contentStyle,
    textStyle,
    accentColor,
    accentBorder = false,
    accessibilityLabel,
}) => {
    const { color, fontSize } = Theme.useTheme()
    const scale = useSharedValue(1)

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: disabled ? 0.48 : 1,
    }))

    return (
        <Animated.View style={[animStyle, style]}>
            <Pressable
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel ?? label}
                onPress={onPress}
                onPressIn={() => {
                    scale.value = withSpring(0.95, SPRING_CONFIG)
                }}
                onPressOut={() => {
                    scale.value = withSpring(1, SPRING_CONFIG)
                }}>
                <LiquidGlassSurface
                    radius={radius}
                    variant={variant}
                    accentColor={accentColor}
                    accentBorder={accentBorder || variant === 'tinted'}
                    contentStyle={[
                        {
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            columnGap: 6,
                        },
                        contentStyle,
                    ]}>
                    {children}
                    {label ? (
                        <Text
                            numberOfLines={1}
                            style={[
                                {
                                    color:
                                        variant === 'tinted'
                                            ? accentColor ?? color.primary._600
                                            : color.text._100,
                                    fontSize: fontSize.m,
                                    fontWeight: '600',
                                },
                                textStyle,
                            ]}>
                            {label}
                        </Text>
                    ) : null}
                </LiquidGlassSurface>
            </Pressable>
        </Animated.View>
    )
}
