import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Theme } from '@lib/theme/ThemeManager'

export const LiquidBackdrop: React.FC = () => {
    const { color } = Theme.useTheme()
    const isDark = color.mode === 'dark'

    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
            <LinearGradient
                colors={
                    isDark
                        ? ['#0B0F17', '#0F172A', '#0B111C']
                        : ['#F2F6FC', '#EDF4FE', '#F7F9FD']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />
            <LinearGradient
                colors={
                    isDark
                        ? ['rgba(56, 189, 248, 0.16)', 'rgba(56, 189, 248, 0)']
                        : ['rgba(10, 132, 255, 0.14)', 'rgba(10, 132, 255, 0)']
                }
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={styles.topOrb}
            />
            <LinearGradient
                colors={
                    isDark
                        ? ['rgba(14, 165, 233, 0.12)', 'rgba(14, 165, 233, 0)']
                        : ['rgba(56, 189, 248, 0.13)', 'rgba(56, 189, 248, 0)']
                }
                start={{ x: 0.8, y: 0.2 }}
                end={{ x: 0.1, y: 0.9 }}
                style={styles.bottomOrb}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    topOrb: {
        position: 'absolute',
        top: -80,
        right: -70,
        width: 300,
        height: 300,
        borderRadius: 150,
    },
    bottomOrb: {
        position: 'absolute',
        bottom: 60,
        left: -90,
        width: 320,
        height: 320,
        borderRadius: 160,
    },
})
