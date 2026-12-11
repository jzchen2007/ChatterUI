import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { randomUUID } from 'expo-crypto'
import { Image } from 'expo-image'
import { launchImageLibraryAsync, requestMediaLibraryPermissionsAsync } from 'expo-image-picker'
import { router } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    Keyboard,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native'
import { useMMKVBoolean } from 'react-native-mmkv'
import Animated, {
    BounceIn,
    FadeIn,
    FadeOut,
    LinearTransition,
    ZoomOut,
} from 'react-native-reanimated'
import { useShallow } from 'zustand/react/shallow'

import IconButton from '@components/buttons/IconButton'
import ThemedMarkdownInput, { type MarkdownInputRef } from '@components/input/ThemedMarkdownInput'
import { LiquidGlassButton, LiquidGlassSurface } from '@components/liquid-glass'
import AudioAttachment from '@components/media/AudioAttachment'
import AudioRecordingSheet from '@components/media/AudioRecordingSheet'
import Alert from '@components/views/Alert'
import { useBottomSheetRef } from '@components/views/BottomSheet'
import CameraSheet from '@components/views/CameraSheet'
import ContextMenu from '@components/views/ContextMenu'
import ThemedSpinner from '@components/views/ThemedSpinner'
import { useAudioAttachmentPicker } from '@lib/audio/useAudioAttachmentPicker'
import { AppSettings } from '@lib/constants/appSettings'
import { useChatGenerating, useCanStartGeneration } from '@lib/engine/generation/hooks'
import { abortGeneration } from '@lib/engine/generation/runtime'
import { submitMessage } from '@lib/engine/Inference'
import { useLocalRuntime } from '@lib/engine/Local/runtime'
import { useActiveProvider } from '@lib/hooks/ActiveProvider'
import { useUnfocusTextInput } from '@lib/hooks/UnfocusTextInput'
import { Chats } from '@lib/state/chat'
import { useChatControlLayoutState } from '@lib/state/components/ChatControls'
import { useChatInputTextStore } from '@lib/state/components/ChatInput'
import { Logger } from '@lib/state/Logger'
import { getContrastingColor } from '@lib/theme/contrast'
import { Theme } from '@lib/theme/ThemeManager'

import ChatOptions from './ChatInputOptions'

export type Attachment = {
    uri: string
    type: 'image' | 'audio' | 'document'
    name: string
}

const VISION_QUICK_CHIPS = [
    { label: '提取文字', prompt: '请准确提取并整理这张图片中的所有文字内容。' },
    { label: '解答此题', prompt: '请仔细识别图片中的题目，并给出清晰、分步骤的解答。' },
    { label: '翻译成中文', prompt: '请识别图片中的文字，并将其准确翻译为通顺的中文。' },
    { label: '这是什么', prompt: '请详细描述并识别这张图片中的主要内容和细节。' },
]

const ChatInput = () => {
    const { t } = useTranslation()
    const inputRef = useUnfocusTextInput<MarkdownInputRef>()
    const { available: activeProvider, mode } = useActiveProvider()
    const hasVision = useLocalRuntime((state) => Boolean(state.session?.projector))
    const loadedModel = useLocalRuntime((state) => state.session?.model)
    const { color, borderRadius, spacing } = Theme.useTheme()
    const { width } = useWindowDimensions()
    const isDark = color.mode === 'dark'
    const [sendOnEnter] = useMMKVBoolean(AppSettings.SendOnEnter)
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const cameraSheetRef = useBottomSheetRef()
    const recordingSheetRef = useBottomSheetRef()
    const setHeight = useChatControlLayoutState((state) => state.setInputHeight)

    const { chatId } = Chats.useChat()
    const { pickAudio, isPreparingAudio } = useAudioAttachmentPicker(chatId, (selected) => {
        setAttachments((current) => [...current, ...selected])
    })
    const isGenerating = useChatGenerating(chatId)
    const canGenerate = useCanStartGeneration(chatId)

    const { newMessage, setNewMessage, clearSubmittedText, cameraTrigger, galleryTrigger } =
        useChatInputTextStore(
            useShallow((state) => ({
                newMessage: state.text,
                setNewMessage: state.setText,
                clearSubmittedText: state.clearSubmittedText,
                cameraTrigger: state.cameraTrigger,
                galleryTrigger: state.galleryTrigger,
            }))
        )

    const prevCamRef = useRef(cameraTrigger)
    const prevGalRef = useRef(galleryTrigger)

    const warnIfVisionUnavailable = (proceedAction: () => void) => {
        if (mode !== 'local' || (loadedModel && hasVision)) {
            proceedAction()
            return
        }
        Alert.alert({
            title: loadedModel ? '当前模型未开启视觉识图' : '尚未加载视觉模型',
            description: loadedModel
                ? `当前加载的「${loadedModel.name}」未关联视觉组件（mmproj），无法直接识别图片内容。建议前往模型管理为 Qwen3-VL 等视觉模型关联对应的 mmproj 文件。`
                : '当前尚未加载支持视觉的本地模型。请前往模型管理导入视觉模型及其配套 mmproj 文件。',
            buttons: [
                {
                    label: '仍要添加图片',
                    onPress: proceedAction,
                },
                {
                    label: '去模型管理',
                    onPress: () => router.push('/models'),
                },
            ],
        })
    }

    const openCameraFlow = () => {
        warnIfVisionUnavailable(() => {
            cameraSheetRef.current?.open()
        })
    }

    const handlePickImage = async () => {
        const permissionResult = await requestMediaLibraryPermissionsAsync()

        if (!permissionResult.granted) {
            Alert.alert({
                title: t('common.errors.permissionRequired'),
                description: t('chat.input.errors.permissionDescription'),
                buttons: [
                    {
                        label: t('common.actions.close'),
                    },
                ],
            })
            return
        }

        const result = await launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            quality: 0.75,
        })

        if (result.canceled) return

        const newAttachments = result.assets
            .map((item) => ({
                uri: item.uri,
                type: 'image' as const,
                name: item.fileName ?? randomUUID().toString(),
            }))
            .filter((item) => !attachments.some((a) => a.uri === item.uri))

        setAttachments((current) => [...current, ...newAttachments])
    }

    const openGalleryFlow = () => {
        warnIfVisionUnavailable(() => {
            void handlePickImage()
        })
    }

    useEffect(() => {
        if (cameraTrigger !== prevCamRef.current) {
            prevCamRef.current = cameraTrigger
            openCameraFlow()
        }
    })

    useEffect(() => {
        if (galleryTrigger !== prevGalRef.current) {
            prevGalRef.current = galleryTrigger
            openGalleryFlow()
        }
    })

    const hasImageAttachment = attachments.some((item) => item.type === 'image')
    const hasOutgoingContent = newMessage.trim().length > 0 || attachments.length > 0
    const neutralChipBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)'
    const tintedChipBg = isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(10, 132, 255, 0.11)'

    const abortResponse = async () => {
        Logger.info(t('chat.input.errors.abortGeneration'))
        if (chatId !== undefined) await abortGeneration(chatId)
    }

    const handleSend = async () => {
        if (!chatId || !canGenerate || isPreparingAudio) return
        const outgoingText =
            newMessage.trim().length > 0
                ? newMessage
                : hasImageAttachment
                  ? '请识别并分析这张图片的内容。'
                  : ''
        if (!outgoingText && attachments.length === 0) return

        Keyboard.dismiss()
        try {
            const accepted = await submitMessage(chatId, {
                text: outgoingText,
                attachmentUris: attachments.map((item) => item.uri),
            })
            if (accepted) {
                clearSubmittedText(chatId, newMessage)
                setAttachments((current) => current.filter((item) => !attachments.includes(item)))
            }
        } catch (error) {
            Logger.errorToast(t('chat.input.errors.failedToSend'))
            Logger.error(error)
        }
    }

    return (
        <Pressable
            onPress={() => {
                if (activeProvider) return
                if (mode === 'local') {
                    router.push('/models')
                } else router.push('/connections')
            }}
            onLayout={(e) => {
                setHeight(e.nativeEvent.layout.height)
            }}
            disabled={activeProvider}
            style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 8,
            }}>
            <LiquidGlassSurface
                radius={24}
                variant="elevated"
                accentBorder={hasImageAttachment}
                contentStyle={{
                    paddingTop: 10,
                    paddingBottom: 8,
                    paddingHorizontal: 12,
                    rowGap: 8,
                }}>
                <Animated.FlatList
                    itemLayoutAnimation={LinearTransition}
                    style={{
                        display: attachments.length > 0 ? 'flex' : 'none',
                        backgroundColor: isDark
                            ? 'rgba(255, 255, 255, 0.04)'
                            : 'rgba(15, 23, 42, 0.04)',
                        borderRadius: borderRadius.l,
                    }}
                    horizontal
                    contentContainerStyle={{ columnGap: spacing.l, padding: spacing.m }}
                    data={attachments}
                    keyExtractor={(item) => item.uri}
                    renderItem={({ item }) => {
                        return (
                            <Animated.View
                                entering={BounceIn}
                                exiting={ZoomOut.duration(100)}
                                style={{ alignItems: 'center', rowGap: 8 }}>
                                {item.type === 'image' ? (
                                    <Image
                                        source={{ uri: item.uri }}
                                        style={{
                                            width: 84,
                                            height: undefined,
                                            aspectRatio: 1,
                                            borderRadius: borderRadius.l,
                                            borderWidth: 1.5,
                                            borderColor: color.primary._500,
                                        }}
                                    />
                                ) : (
                                    <View
                                        style={{
                                            width: Math.min(240, width - 64),
                                            paddingRight: 32,
                                        }}>
                                        <AudioAttachment
                                            source={{
                                                uri: item.uri,
                                                name: item.name,
                                                chatId: chatId ?? -1,
                                            }}
                                        />
                                    </View>
                                )}

                                <IconButton
                                    iconName="close"
                                    iconSize={13}
                                    viewStyle={{
                                        position: 'absolute',
                                        top: 4,
                                        right: item.type === 'image' ? 4 : 0,
                                        paddingHorizontal: 4,
                                        paddingVertical: 4,
                                        borderRadius: borderRadius.xl3,
                                        borderWidth: 1,
                                        borderColor: color.neutral._400,
                                        backgroundColor: color.neutral._200,
                                    }}
                                    onPress={() => {
                                        setAttachments(attachments.filter((a) => a.uri !== item.uri))
                                    }}
                                />
                            </Animated.View>
                        )
                    }}
                />

                {hasImageAttachment && (
                    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ columnGap: 8, paddingHorizontal: 2 }}>
                            {VISION_QUICK_CHIPS.map((chip) => (
                                <LiquidGlassButton
                                    key={chip.label}
                                    variant="tinted"
                                    radius={999}
                                    onPress={() => setNewMessage(chip.prompt)}
                                    contentStyle={{ paddingHorizontal: 11, paddingVertical: 5 }}>
                                    <Text
                                        style={{
                                            color: color.primary._600,
                                            fontSize: 12,
                                            fontWeight: '600',
                                        }}>
                                        {chip.label}
                                    </Text>
                                </LiquidGlassButton>
                            ))}
                        </ScrollView>
                    </Animated.View>
                )}

                <AudioRecordingSheet
                    ref={recordingSheetRef}
                    chatId={chatId ?? -1}
                    onAttach={(recording) => setAttachments((current) => [...current, recording])}
                />
                <CameraSheet
                    onTakePicture={(picture) => {
                        setAttachments((current) => [
                            ...current,
                            {
                                name: randomUUID().toString(),
                                uri: picture.uri,
                                type: 'image',
                            },
                        ])
                    }}
                    ref={cameraSheetRef}
                />

                {/* 上行：全宽输入区，保障 360dp 窄屏下占位提示与正文不折行挤压 */}
                <ThemedMarkdownInput
                    ref={inputRef}
                    style={{
                        color: color.text._100,
                        backgroundColor: 'transparent',
                        borderWidth: 0,
                        minHeight: 36,
                        maxHeight: 124,
                        fontSize: 15,
                        paddingHorizontal: 4,
                        paddingVertical: 4,
                    }}
                    numberOfLines={6}
                    placeholder={
                        activeProvider
                            ? hasImageAttachment
                                ? '输入关于图片的问题…'
                                : '问点什么，或拍照识图…'
                            : mode === 'local'
                              ? '点击加载本地模型…'
                              : t('chat.input.noConnection')
                    }
                    editable={activeProvider}
                    placeholderTextColor={color.text._500}
                    value={newMessage}
                    onChangeText={setNewMessage}
                    multiline
                    submitBehavior={
                        sendOnEnter
                            ? isPreparingAudio
                                ? 'submit'
                                : 'blurAndSubmit'
                            : 'newline'
                    }
                    onSubmitEditing={sendOnEnter ? handleSend : undefined}
                />

                {/* 下行：左侧统一圆形工具按钮，右侧发送/停止按钮 */}
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            columnGap: 8,
                            alignItems: 'center',
                        }}>
                        <ChatOptions disabled={!activeProvider} />
                        <TouchableOpacity
                            activeOpacity={0.75}
                            onPress={openCameraFlow}
                            accessibilityRole="button"
                            accessibilityLabel="拍照识图"
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 17,
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: tintedChipBg,
                            }}>
                            <MaterialIcons
                                name="photo-camera"
                                size={18}
                                color={color.primary._500}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.75}
                            onPress={openGalleryFlow}
                            accessibilityRole="button"
                            accessibilityLabel="相册选图"
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 17,
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: neutralChipBg,
                            }}>
                            <MaterialIcons
                                name="photo-library"
                                size={18}
                                color={color.text._200}
                            />
                        </TouchableOpacity>
                        <ContextMenu disabled={!activeProvider} placement="top">
                            <ContextMenu.Trigger>
                                <View
                                    style={{
                                        width: 34,
                                        height: 34,
                                        borderRadius: 17,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: neutralChipBg,
                                        opacity: activeProvider ? 1 : 0.45,
                                    }}>
                                    <MaterialIcons
                                        name="mic-none"
                                        size={18}
                                        color={color.text._200}
                                    />
                                </View>
                            </ContextMenu.Trigger>
                            <ContextMenu.Body>
                                <ContextMenu.Button
                                    label={t('audio.record')}
                                    icon="audio"
                                    onPress={() => recordingSheetRef.current?.open()}
                                />
                                <ContextMenu.Button
                                    label={t('audio.add')}
                                    icon="sound"
                                    closeOnPress={false}
                                    onPress={async (close) => {
                                        close()
                                        try {
                                            await pickAudio()
                                        } catch (error) {
                                            Logger.errorToast(t('audio.addFailed'), error)
                                        }
                                    }}
                                />
                            </ContextMenu.Body>
                        </ContextMenu>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={
                            (isPreparingAudio && !isGenerating) ||
                            (!canGenerate && !isGenerating) ||
                            !chatId ||
                            (!activeProvider && !isGenerating) ||
                            (!hasOutgoingContent && !isGenerating)
                        }
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: !activeProvider
                                ? neutralChipBg
                                : isGenerating
                                  ? color.error._500
                                  : hasOutgoingContent
                                    ? color.primary._500
                                    : neutralChipBg,
                        }}
                        onPress={isGenerating ? abortResponse : handleSend}>
                        {isPreparingAudio && !isGenerating ? (
                            <ThemedSpinner
                                size={18}
                                color={getContrastingColor(color.primary._500)}
                            />
                        ) : (
                            <MaterialIcons
                                name={isGenerating ? 'stop' : 'arrow-upward'}
                                color={
                                    isGenerating
                                        ? '#FFFFFF'
                                        : activeProvider && hasOutgoingContent
                                          ? getContrastingColor(color.primary._500)
                                          : color.text._500
                                }
                                size={20}
                            />
                        )}
                    </TouchableOpacity>
                </View>
            </LiquidGlassSurface>
        </Pressable>
    )
}

export default ChatInput
