import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { useRouter } from 'expo-router'
import React, { type ComponentProps } from 'react'
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import { LiquidGlassButton, LiquidGlassSurface } from '@components/liquid-glass'
import { useLocalRuntime } from '@lib/engine/Local/runtime'
import { useAppMode } from '@lib/state/AppMode'
import { useChatControlLayoutState } from '@lib/state/components/ChatControls'
import { useChatInputTextStore } from '@lib/state/components/ChatInput'
import { Theme } from '@lib/theme/ThemeManager'

import { formatCompactModelName } from './ChatModelName'

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name']

const QUICK_PROMPTS: { icon: MaterialIconName; text: string }[] = [
    { icon: 'edit', text: '把下面这段话润色得更专业' },
    { icon: 'summarize', text: '用三句话总结核心要点' },
    { icon: 'compare-arrows', text: '帮我对比两个方案的优缺点' },
    { icon: 'lightbulb-outline', text: '用通俗易懂的语言解释这个概念' },
]

const ChatFooter = ({ chatLength }: { chatLength: number }) => {
    const { color, fontSize } = Theme.useTheme()
    const { width } = useWindowDimensions()
    const router = useRouter()
    const { appMode } = useAppMode()
    const model = useLocalRuntime((state) => state.session?.model)
    const hasVision = useLocalRuntime((state) => Boolean(state.session?.projector))
    const inputHeight = useChatControlLayoutState((state) => state.inputHeight)
    const setText = useChatInputTextStore((state) => state.setText)
    const triggerCamera = useChatInputTextStore((state) => state.triggerCamera)
    const triggerGallery = useChatInputTextStore((state) => state.triggerGallery)

    const isDark = color.mode === 'dark'
    const isCompact = width < 390

    if (chatLength > 0) {
        return (
            <View style={styles.historyFooter}>
                <LiquidGlassSurface radius={999} variant="clear" contentStyle={styles.historyPill}>
                    <Text style={{ color: color.text._500, fontSize: fontSize.s }}>
                        以上为对话起点
                    </Text>
                </LiquidGlassSurface>
            </View>
        )
    }

    const compactModelName = model ? formatCompactModelName(model.name) : ''
    const statusDotColor = model ? (hasVision ? '#10B981' : color.primary._500) : color.text._500
    const statusText = model
        ? `${compactModelName} · ${hasVision ? '离线识图已就绪' : '离线文本问答'}`
        : appMode === 'local'
          ? '离线端侧运行 · 点击上方选择模型'
          : '远程 API 模式'

    const cameraBadgeBg = isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(10, 132, 255, 0.10)'
    const galleryBadgeBg = isDark ? 'rgba(20, 184, 166, 0.16)' : 'rgba(13, 148, 136, 0.10)'
    const galleryIconColor = isDark ? '#2DD4BF' : '#0D9488'
    const promptIconBg = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)'

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
                styles.welcomeContainer,
                {
                    paddingHorizontal: isCompact ? 16 : 20,
                    paddingTop: isCompact ? 12 : 20,
                    paddingBottom: Math.max(inputHeight + 24, 132),
                    rowGap: isCompact ? 14 : 18,
                },
            ]}>
            <View style={styles.heroHeader}>
                <LiquidGlassSurface
                    radius={16}
                    variant="tinted"
                    contentStyle={{
                        width: isCompact ? 46 : 50,
                        height: isCompact ? 46 : 50,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                    <MaterialIcons
                        name="auto-awesome"
                        size={isCompact ? 24 : 26}
                        color={color.primary._500}
                    />
                </LiquidGlassSurface>
                <Text
                    style={[
                        styles.heroTitle,
                        { color: color.text._100, fontSize: isCompact ? 20 : 22 },
                    ]}>
                    有什么可以帮你？
                </Text>
                <View style={styles.statusRow}>
                    <View style={[styles.statusDot, { backgroundColor: statusDotColor }]} />
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[styles.statusText, { color: color.text._400 }]}>
                        {statusText}
                    </Text>
                </View>
            </View>

            {appMode === 'local' && !model && (
                <LiquidGlassButton
                    variant="tinted"
                    accentBorder
                    radius={16}
                    onPress={() => router.push('/models')}
                    style={{ width: '100%' }}
                    contentStyle={styles.bannerContent}>
                    <MaterialIcons name="download" size={18} color={color.primary._500} />
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: color.text._100, fontSize: 13.5, fontWeight: '600' }}>
                            请先导入或加载本地模型
                        </Text>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            style={{ color: color.text._400, fontSize: 12, marginTop: 2 }}>
                            前往模型管理选择 Download/LLM_Models 中的模型
                        </Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={18} color={color.primary._500} />
                </LiquidGlassButton>
            )}

            <View style={styles.actionGrid}>
                <LiquidGlassButton
                    variant="elevated"
                    radius={20}
                    onPress={triggerCamera}
                    style={styles.actionCard}
                    contentStyle={styles.actionCardInner}>
                    <View style={[styles.actionIconBadge, { backgroundColor: cameraBadgeBg }]}>
                        <MaterialIcons name="photo-camera" size={20} color={color.primary._500} />
                    </View>
                    <Text style={[styles.actionTitle, { color: color.text._100 }]}>拍照提问</Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[styles.actionDesc, { color: color.text._500 }]}>
                        拍题 · 识物 · 扫文字
                    </Text>
                </LiquidGlassButton>

                <LiquidGlassButton
                    variant="elevated"
                    radius={20}
                    onPress={triggerGallery}
                    style={styles.actionCard}
                    contentStyle={styles.actionCardInner}>
                    <View style={[styles.actionIconBadge, { backgroundColor: galleryBadgeBg }]}>
                        <MaterialIcons name="photo-library" size={20} color={galleryIconColor} />
                    </View>
                    <Text style={[styles.actionTitle, { color: color.text._100 }]}>相册识图</Text>
                    <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[styles.actionDesc, { color: color.text._500 }]}>
                        截图翻译 · 看图分析
                    </Text>
                </LiquidGlassButton>
            </View>

            <View style={styles.promptsSection}>
                <Text style={[styles.sectionLabel, { color: color.text._500 }]}>日常快捷提问</Text>
                <View style={styles.promptsList}>
                    {QUICK_PROMPTS.map((item) => (
                        <LiquidGlassButton
                            key={item.text}
                            variant="clear"
                            radius={16}
                            onPress={() => setText(`${item.text}：`)}
                            style={{ width: '100%' }}
                            contentStyle={styles.promptRow}>
                            <View style={[styles.promptIconBox, { backgroundColor: promptIconBg }]}>
                                <MaterialIcons name={item.icon} size={16} color={color.primary._500} />
                            </View>
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                style={[styles.promptText, { color: color.text._200 }]}>
                                {item.text}
                            </Text>
                            <MaterialIcons name="north-east" size={15} color={color.text._500} />
                        </LiquidGlassButton>
                    ))}
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    historyFooter: {
        paddingBottom: 8,
        paddingTop: 12,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    historyPill: {
        paddingHorizontal: 14,
        paddingVertical: 5,
    },
    welcomeContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    heroHeader: {
        alignItems: 'center',
        rowGap: 8,
    },
    heroTitle: {
        fontWeight: '700',
        letterSpacing: -0.3,
        marginTop: 4,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: 6,
        maxWidth: '92%',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 12.5,
        flexShrink: 1,
    },
    bannerContent: {
        width: '100%',
        justifyContent: 'flex-start',
        paddingHorizontal: 14,
        paddingVertical: 12,
        columnGap: 10,
    },
    actionGrid: {
        flexDirection: 'row',
        columnGap: 10,
    },
    actionCard: {
        flex: 1,
    },
    actionCardInner: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        paddingHorizontal: 14,
        paddingVertical: 14,
        rowGap: 6,
    },
    actionIconBadge: {
        width: 36,
        height: 36,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2,
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    actionDesc: {
        fontSize: 12,
    },
    promptsSection: {
        rowGap: 8,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '600',
        paddingLeft: 4,
    },
    promptsList: {
        rowGap: 8,
    },
    promptRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        columnGap: 10,
    },
    promptIconBox: {
        width: 28,
        height: 28,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    promptText: {
        flex: 1,
        fontSize: 13.5,
        fontWeight: '500',
    },
})

export default ChatFooter
