import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { useRouter } from 'expo-router'
import React from 'react'
import { Pressable, Text, useWindowDimensions, View } from 'react-native'

import { LiquidGlassSurface } from '@components/liquid-glass'
import { useLocalRuntime } from '@lib/engine/Local/runtime'
import { Theme } from '@lib/theme/ThemeManager'

const MODEL_SUFFIX_PATTERN =
    /\b(awq|compatible|instruct|chat|gguf|q4_k_m|q4_k_s|q4_0|q5_k_m|q5_0|q6_k|q8_0|fp16|bf16)\b/gi

export const formatCompactModelName = (rawName: string): string => {
    const cleaned = rawName
        .replace(MODEL_SUFFIX_PATTERN, ' ')
        .replace(/[-_\s]+/g, ' ')
        .trim()
    return cleaned.length > 0 ? cleaned : rawName.trim()
}

const ChatModelName = () => {
    const model = useLocalRuntime((state) => state.session?.model)
    const hasVision = useLocalRuntime((state) => Boolean(state.session?.projector))
    const { color } = Theme.useTheme()
    const { width } = useWindowDimensions()
    const router = useRouter()

    // 根据屏幕宽度动态限制顶栏胶囊最大宽度，确保 360dp 窄屏不挤压左右操作按钮
    const maxPillWidth = Math.max(116, Math.min(184, width - 196))
    const dotColor = model ? (hasVision ? '#10B981' : color.primary._500) : color.text._500
    const displayName = model ? formatCompactModelName(model.name) : '选择模型'

    return (
        <Pressable onPress={() => router.push('/models')} hitSlop={6}>
            <LiquidGlassSurface
                radius={999}
                variant="clear"
                accentBorder={Boolean(model)}
                style={{ maxWidth: maxPillWidth }}
                contentStyle={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    columnGap: 6,
                }}>
                <View
                    style={{
                        width: 7,
                        height: 7,
                        borderRadius: 4,
                        backgroundColor: dotColor,
                    }}
                />
                <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                        flexShrink: 1,
                        fontSize: 13,
                        fontWeight: '600',
                        color: model ? color.text._100 : color.text._400,
                    }}>
                    {displayName}
                </Text>
                <MaterialIcons name="keyboard-arrow-down" size={16} color={color.text._400} />
            </LiquidGlassSurface>
        </Pressable>
    )
}

export default ChatModelName
