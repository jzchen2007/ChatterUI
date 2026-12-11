import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Theme } from '@lib/theme/ThemeManager'

export const LiquidBackdrop: React.FC = () => {
    const { color } = Theme.useTheme()
    const isDark = color.mode === 'dark'

    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <LinearGradient
                colors={
                    isDark
                        ? ['#0A0E17', '#0D1422', '#090D15']
                        : ['#F6F9FE', '#F2F6FC', '#F8FAFD']
                }
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            <LinearGradient
                colors={
                    isDark
                        ? [
                              'rgba(56, 189, 248, 0.09)',
                              'rgba(14, 165, 233, 0.03)',
                              'rgba(10, 14, 23, 0)',
                          ]
                        : [
                              'rgba(10, 132, 255, 0.07)',
                              'rgba(56, 189, 248, 0.02)',
                              'rgba(255, 255, 255, 0)',
                          ]
                }
                locations={[0, 0.38, 0.75]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
        </View>
    )
}
