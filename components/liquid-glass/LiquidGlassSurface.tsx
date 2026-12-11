import { LinearGradient } from 'expo-linear-gradient'
import React, { type ReactNode } from 'react'
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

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
                ? 'rgba(16, 42, 72, 0.90)'
                : 'rgba(235, 245, 255, 0.94)'
            : variant === 'elevated'
              ? isDark
                  ? 'rgba(24, 32, 46, 0.95)'
                  : 'rgba(255, 255, 255, 0.96)'
              : isDark
                ? 'rgba(22, 29, 42, 0.84)'
                : 'rgba(255, 255, 255, 0.86)'

    const borderColor = accentBorder
        ? isDark
            ? `${tint}66`
            : `${tint}44`
        : variant === 'tinted'
          ? isDark
              ? 'rgba(56, 189, 248, 0.28)'
              : 'rgba(10, 132, 255, 0.20)'
          : variant === 'elevated'
            ? isDark
                ? 'rgba(255, 255, 255, 0.12)'
                : 'rgba(15, 23, 42, 0.08)'
            : isDark
              ? 'rgba(255, 255, 255, 0.09)'
              : 'rgba(15, 23, 42, 0.07)'

    const specularColors: [string, string, string] =
        variant === 'tinted'
            ? isDark
                ? ['rgba(125, 211, 252, 0.10)', 'rgba(56, 189, 248, 0.03)', 'rgba(14, 165, 233, 0.06)']
                : ['rgba(255, 255, 255, 0.65)', 'rgba(235, 245, 255, 0.20)', 'rgba(10, 132, 255, 0.05)']
            : isDark
              ? ['rgba(255, 255, 255, 0.06)', 'rgba(255, 255, 255, 0.01)', 'rgba(56, 189, 248, 0.03)']
              : ['rgba(255, 255, 255, 0.72)', 'rgba(255, 255, 255, 0.22)', 'rgba(226, 238, 252, 0.14)']

    const topRimColor = isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.70)'

    const boxShadow =
        variant === 'elevated'
            ? [
                  {
                      offsetX: 0,
                      offsetY: isDark ? 8 : 6,
                      blurRadius: isDark ? 22 : 20,
                      spreadDistance: 0,
                      color: isDark ? 'rgba(0, 0, 0, 0.40)' : 'rgba(15, 23, 42, 0.07)',
                  },
              ]
            : [
                  {
                      offsetX: 0,
                      offsetY: isDark ? 3 : 2,
                      blurRadius: isDark ? 12 : 10,
                      spreadDistance: 0,
                      color: isDark ? 'rgba(0, 0, 0, 0.24)' : 'rgba(15, 23, 42, 0.04)',
                  },
              ]

    return (
        <View
            style={[
                styles.outer,
                {
                    borderRadius: radius,
                    backgroundColor: baseBg,
                    borderColor,
                    ...(Platform.OS !== 'web' ? { boxShadow } : {}),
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
                    style={StyleSheet.absoluteFill}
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
        left: 14,
        right: 14,
        height: StyleSheet.hairlineWidth,
        opacity: 0.85,
    },
})
