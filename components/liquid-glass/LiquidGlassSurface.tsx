import { LinearGradient } from 'expo-linear-gradient'
import React, { type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { Theme } from '@lib/theme/ThemeManager'

export type LiquidGlassVariant = 'clear' | 'tinted' | 'elevated'

type LiquidGlassSurfaceProps = {
    children?: ReactNode
    style?: StyleProp<ViewStyle>
    contentStyle?: StyleProp<ViewStyle>
    radius?: number
    variant?: LiquidGlassVariant
    accentColor?: string
    accentBorder?: boolean
}

export const LiquidGlassSurface: React.FC<LiquidGlassSurfaceProps> = ({
    children,
    style,
    contentStyle,
    radius = 20,
    variant = 'clear',
    accentColor,
    accentBorder = false,
}) => {
    const { color } = Theme.useTheme()
    const isDark = color.mode === 'dark'
    const tint = accentColor ?? color.primary._500

    const baseBg =
        variant === 'tinted'
            ? isDark
                ? 'rgba(14, 48, 82, 0.72)'
                : 'rgba(10, 132, 255, 0.14)'
            : variant === 'elevated'
              ? isDark
                  ? 'rgba(22, 30, 44, 0.86)'
                  : 'rgba(255, 255, 255, 0.88)'
              : isDark
                ? 'rgba(21, 27, 38, 0.74)'
                : 'rgba(255, 255, 255, 0.78)'

    const borderColor = accentBorder
        ? isDark
            ? `${tint}88`
            : `${tint}66`
        : isDark
          ? 'rgba(255, 255, 255, 0.14)'
          : 'rgba(255, 255, 255, 0.92)'

    const specularColors: [string, string, string] =
        variant === 'tinted'
            ? isDark
                ? ['rgba(125, 211, 252, 0.24)', 'rgba(56, 189, 248, 0.08)', 'rgba(14, 165, 233, 0.14)']
                : ['rgba(255, 255, 255, 0.85)', 'rgba(219, 238, 255, 0.35)', 'rgba(10, 132, 255, 0.12)']
            : isDark
              ? ['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.03)', 'rgba(56, 189, 248, 0.06)']
              : ['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.45)', 'rgba(214, 235, 255, 0.32)']

    const topRimColor = isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.96)'

    return (
        <View
            style={[
                styles.outer,
                {
                    borderRadius: radius,
                    backgroundColor: baseBg,
                    borderColor,
                    shadowColor: isDark ? '#000000' : '#0F172A',
                    shadowOpacity: isDark ? 0.38 : 0.08,
                    shadowRadius: variant === 'elevated' ? 18 : 12,
                    shadowOffset: { width: 0, height: variant === 'elevated' ? 8 : 4 },
                    elevation: variant === 'elevated' ? 6 : 3,
                },
                style,
            ]}>
            <View style={[styles.clip, { borderRadius: radius }]}>
                <LinearGradient
                    pointerEvents="none"
                    colors={specularColors}
                    locations={[0, 0.55, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                />
                <View
                    pointerEvents="none"
                    style={[
                        styles.topRim,
                        {
                            backgroundColor: topRimColor,
                        },
                    ]}
                />
                <View style={contentStyle}>{children}</View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    outer: {
        borderWidth: 1,
    },
    clip: {
        overflow: 'hidden',
        position: 'relative',
    },
    topRim: {
        position: 'absolute',
        top: 0,
        left: 12,
        right: 12,
        height: 1,
        opacity: 0.9,
    },
})
