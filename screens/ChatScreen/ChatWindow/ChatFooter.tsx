import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { useRouter } from 'expo-router'
import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { LiquidGlassBadge, LiquidGlassButton, LiquidGlassSurface } from '@components/liquid-glass'
import { useLocalRuntime } from '@lib/engine/Local/runtime'
import { useAppMode } from '@lib/state/AppMode'
import { useChatControlLayoutState } from '@lib/state/components/ChatControls'
import { useChatInputTextStore } from '@lib/state/components/ChatInput'
import { Theme } from '@lib/theme/ThemeManager'

const QUICK_PROMPTS = [
    '把下面这段话润色得更专业',
    '用三句话总结核心要点',
    '帮我对比两个方案的优缺点',
    '用通俗易懂的语言解释这个概念',
]

const ChatFooter = ({ chatLength }: { chatLength: number }) => {
    const { color, fontSize } = Theme.useTheme()
    const router = useRouter()
    const { appMode } = useAppMode()
    const model = useLocalRuntime((state) => state.session?.model)
    const hasVision = useLocalRuntime((state) => Boolean(state.session?.projector))
    const inputHeight = useChatControlLayoutState((state) => state.inputHeight)
    const setText = useChatInputTextStore((state) => state.setText)
    const triggerCamera = useChatInputTextStore((state) => state.triggerCamera)
    const triggerGallery = useChatInputTextStore((state) => state.triggerGallery)

    if (chatLength > 0) {
        return (
            <View style={styles.historyFooter}>
                <LiquidGlassSurface
                    radius={999}
                    variant="clear"
                    contentStyle={styles.historyPill}>
                    <Text style={{ color: color.text._500, fontSize: fontSize.s }}>
                        以上为对话起点
                    </Text>
                </LiquidGlassSurface>
            </View>
        )
    }

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
                styles.welcomeContainer,
                { paddingBottom: Math.max(inputHeight + 28, 120) },
            ]}>
            <View style={styles.heroHeader}>
                <LiquidGlassSurface
                    radius={26}
                    variant="tinted"
                    accentBorder
                    contentStyle={styles.heroIconBox}>
                    <MaterialIcons name="auto-awesome" size={30} color={color.primary._500} />
                </LiquidGlassSurface>
                <Text style={[styles.heroTitle, { color: color.text._100 }]}>
                    LiquidChat 离线助手
                </Text>
                <Text style={[styles.heroSubtitle, { color: color.text._400 }]}>
                    日常准确问答 · 离线拍照识图 · 隐私本地运行
                </Text>
                <View style={styles.badgeRow}>
                    <LiquidGlassBadge
                        label={
                            model
                                ? hasVision
                                    ? `${model.name} · 识图就绪`
                                    : `${model.name} · 纯文本`
                                : appMode === 'local'
                                  ? '未加载本地模型'
                                  : '远程 API 模式'
                        }
                        active={Boolean(model && hasVision)}
                    />
                </View>
            </View>

            {appMode === 'local' && !model && (
                <LiquidGlassButton
                    variant="tinted"
                    accentBorder
                    radius={18}
                    onPress={() => router.push('/models')}
                    style={{ width: '100%' }}
                    contentStyle={styles.bannerContent}>
                    <MaterialIcons name="download" size={20} color={color.primary._500} />
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: color.text._100, fontSize: 14, fontWeight: '600' }}>
                            请先导入或加载本地模型
                        </Text>
                        <Text style={{ color: color.text._400, fontSize: 12, marginTop: 2 }}>
                            手机 Download/LLM_Models 内已有 Qwen3 模型 · 点此前往选择
                        </Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={20} color={color.primary._500} />
                </LiquidGlassButton>
            )}

            <View style={styles.actionGrid}>
                <LiquidGlassButton
                    variant="tinted"
                    radius={22}
                    onPress={triggerCamera}
                    style={styles.actionCard}
                    contentStyle={styles.actionCardInner}>
                    <MaterialIcons name="photo-camera" size={26} color={color.primary._500} />
                    <Text style={[styles.actionTitle, { color: color.text._100 }]}>拍照提问</Text>
                    <Text style={[styles.actionDesc, { color: color.text._500 }]}>
                        拍题 · 识物 · 扫文字
                    </Text>
                </LiquidGlassButton>

                <LiquidGlassButton
                    variant="elevated"
                    radius={22}
                    onPress={triggerGallery}
                    style={styles.actionCard}
                    contentStyle={styles.actionCardInner}>
                    <MaterialIcons name="photo-library" size={26} color={color.primary._500} />
                    <Text style={[styles.actionTitle, { color: color.text._100 }]}>相册识图</Text>
                    <Text style={[styles.actionDesc, { color: color.text._500 }]}>
                        截图翻译 · 看图分析
                    </Text>
                </LiquidGlassButton>
            </View>

            <View style={styles.chipsSection}>
                <Text style={[styles.sectionLabel, { color: color.text._500 }]}>
                    日常快捷提问
                </Text>
                <View style={styles.chipsWrap}>
                    {QUICK_PROMPTS.map((prompt) => (
                        <LiquidGlassButton
                            key={prompt}
                            variant="clear"
                            radius={16}
                            onPress={() => setText(`${prompt}：`)}
                            contentStyle={styles.chipContent}>
                            <Text style={{ color: color.text._200, fontSize: 13 }}>{prompt}</Text>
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
        paddingHorizontal: 18,
        paddingTop: 20,
        rowGap: 18,
    },
    heroHeader: {
        alignItems: 'center',
        rowGap: 8,
    },
    heroIconBox: {
        width: 62,
        height: 62,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    heroTitle: {
        fontSize: 23,
        fontWeight: '700',
        letterSpacing: -0.3,
        marginTop: 4,
    },
    heroSubtitle: {
        fontSize: 13,
        textAlign: 'center',
    },
    badgeRow: {
        marginTop: 4,
    },
    bannerContent: {
        width: '100%',
        justifyContent: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 14,
        columnGap: 12,
    },
    actionGrid: {
        flexDirection: 'row',
        columnGap: 12,
    },
    actionCard: {
        flex: 1,
    },
    actionCardInner: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 16,
        rowGap: 6,
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginTop: 4,
    },
    actionDesc: {
        fontSize: 12,
    },
    chipsSection: {
        rowGap: 10,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '600',
        paddingLeft: 4,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chipContent: {
        paddingHorizontal: 13,
        paddingVertical: 8,
    },
})

export default ChatFooter
