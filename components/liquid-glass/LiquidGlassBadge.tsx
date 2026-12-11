import React from 'react'
import { Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { Theme } from '@lib/theme/ThemeManager'

import { LiquidGlassSurface } from './LiquidGlassSurface'

type LiquidGlassBadgeProps = {
    label: string
    active?: boolean
    activeColor?: string
    compact?: boolean
    style?: StyleProp<ViewStyle>
}

export const LiquidGlassBadge: React.FC<LiquidGlassBadgeProps> = ({
    label,
    active = false,
    activeColor,
    compact = false,
    style,
}) => {
    const { color } = Theme.useTheme()
    const isDark = color.mode === 'dark'
    const dotColor = active ? (activeColor ?? '#10B981') : color.text._500

    return (
        <LiquidGlassSurface
            radius={999}
            variant={active ? 'tinted' : 'clear'}
            accentColor={active ? dotColor : undefined}
            accentBorder={active}
            style={style}
            contentStyle={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: compact ? 8 : 10,
                paddingVertical: compact ? 3 : 4,
                columnGap: compact ? 4 : 5,
            }}>
            <View
                style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: dotColor,
                }}
            />
            <Text
                numberOfLines={1}
                style={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: active
                        ? isDark
                            ? '#A7F3D0'
                            : '#047857'
                        : color.text._400,
                }}>
                {label}
            </Text>
        </LiquidGlassSurface>
    )
}
