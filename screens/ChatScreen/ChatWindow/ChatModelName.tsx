import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { useRouter } from 'expo-router'
import React from 'react'
import { Pressable, Text } from 'react-native'

import { LiquidGlassBadge, LiquidGlassSurface } from '@components/liquid-glass'
import { useLocalRuntime } from '@lib/engine/Local/runtime'
import { Theme } from '@lib/theme/ThemeManager'

const ChatModelName = () => {
    const model = useLocalRuntime((state) => state.session?.model)
    const hasVision = useLocalRuntime((state) => Boolean(state.session?.projector))
    const { color } = Theme.useTheme()
    const router = useRouter()

    return (
        <Pressable onPress={() => router.push('/models')}>
            <LiquidGlassSurface
                radius={999}
                variant="elevated"
                accentBorder={Boolean(model)}
                style={{ maxWidth: 260 }}
                contentStyle={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    columnGap: 8,
                }}>
                <MaterialIcons
                    name="auto-awesome"
                    size={15}
                    color={model ? color.primary._500 : color.text._500}
                />
                <Text
                    numberOfLines={1}
                    style={{
                        flexShrink: 1,
                        fontSize: 13,
                        fontWeight: '600',
                        color: model ? color.text._100 : color.text._400,
                    }}>
                    {model ? model.name : '点击选择模型'}
                </Text>
                <LiquidGlassBadge
                    label={model ? (hasVision ? '识图' : '纯文本') : '未加载'}
                    active={Boolean(model && hasVision)}
                />
            </LiquidGlassSurface>
        </Pressable>
    )
}

export default ChatModelName
