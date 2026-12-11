import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { randomUUID } from 'expo-crypto'
import { Image } from 'expo-image'
import { launchImageLibraryAsync, requestMediaLibraryPermissionsAsync } from 'expo-image-picker'
import { router } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native'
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
import { XAxisOnlyTransition } from '@lib/animations/transitions'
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
    const isDark = color.mode === 'dark'
    const [sendOnEnter] = useMMKVBoolean(AppSettings.SendOnEnter)
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const [hideOptions, setHideOptions] = useState(false)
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
                width: '96%',
                alignSelf: 'center',
                bottom: 6,
            }}>
            <LiquidGlassSurface
                radius={26}
                variant="elevated"
                accentBorder={hasImageAttachment}
                contentStyle={{
                    paddingVertical: spacing.m,
                    paddingHorizontal: spacing.m,
                    rowGap: spacing.m,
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
                                            width: 108,
                                            height: undefined,
                                            aspectRatio: 1,
                                            borderRadius: borderRadius.l,
                                            borderWidth: 1.5,
                                            borderColor: color.primary._500,
                                        }}
                                    />
                                ) : (
                                    <View style={{ width: 280, paddingRight: 32 }}>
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
                                    iconSize={15}
                                    viewStyle={{
                                        position: 'absolute',
                                        top: 5,
                                        right: item.type === 'image' ? 5 : 0,
                                        paddingHorizontal: 5,
                                        paddingVertical: 5,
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
                                    contentStyle={{ paddingHorizontal: 12, paddingVertical: 6 }}>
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

                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        columnGap: 6,
                    }}>
                    <Animated.View layout={XAxisOnlyTransition}>
                        {!hideOptions ? (
                            <Animated.View
                                entering={FadeIn}
                                exiting={FadeOut}
                                style={{
                                    flexDirection: 'row',
                                    columnGap: 6,
                                    alignItems: 'center',
                                }}>
                                <ChatOptions disabled={!activeProvider} />
                                <LiquidGlassButton
                                    radius={999}
                                    variant="tinted"
                                    onPress={openCameraFlow}
                                    accessibilityLabel="拍照识图"
                                    contentStyle={{ paddingHorizontal: 9, paddingVertical: 9 }}>
                                    <MaterialIcons
                                        name="photo-camera"
                                        size={20}
                                        color={color.primary._500}
                                    />
                                </LiquidGlassButton>
                                <LiquidGlassButton
                                    radius={999}
                                    variant="clear"
                                    onPress={openGalleryFlow}
                                    accessibilityLabel="相册选图"
                                    contentStyle={{ paddingHorizontal: 9, paddingVertical: 9 }}>
                                    <MaterialIcons
                                        name="photo-library"
                                        size={20}
                                        color={color.primary._500}
                                    />
                                </LiquidGlassButton>
                                <ContextMenu disabled={!activeProvider} placement="top">
                                    <ContextMenu.Trigger
                                        icon="paper-clip"
                                        iconSize={18}
                                        iconStyle={{
                                            color: color.text._400,
                                            padding: 7,
                                            backgroundColor: color.neutral._200,
                                            borderRadius: 16,
                                            opacity: activeProvider ? 1 : 0.5,
                                        }}
                                    />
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
                            </Animated.View>
                        ) : (
                            <Animated.View entering={FadeIn} exiting={FadeOut}>
                                <IconButton
                                    iconSize={18}
                                    iconStyle={{
                                        color: color.text._400,
                                    }}
                                    viewStyle={{
                                        paddingHorizontal: 5,
                                        paddingVertical: 5,
                                        backgroundColor: color.neutral._200,
                                        borderRadius: 32,
                                    }}
                                    variant="tertiary"
                                    iconName="right"
                                    onPress={() => setHideOptions(false)}
                                />
                            </Animated.View>
                        )}
                    </Animated.View>

                    <Animated.View layout={XAxisOnlyTransition} style={{ flex: 1 }}>
                        <ThemedMarkdownInput
                            ref={inputRef}
                            style={{
                                color: color.text._100,
                                backgroundColor: isDark
                                    ? 'rgba(11, 15, 23, 0.55)'
                                    : 'rgba(242, 246, 252, 0.85)',
                                borderWidth: 1,
                                borderColor: activeProvider
                                    ? isDark
                                        ? 'rgba(56, 189, 248, 0.25)'
                                        : 'rgba(10, 132, 255, 0.22)'
                                    : color.neutral._400,
                                borderRadius: 18,
                                paddingHorizontal: spacing.l,
                                paddingVertical: 10,
                            }}
                            onPress={() => {
                                setHideOptions(!!newMessage)
                            }}
                            numberOfLines={8}
                            placeholder={
                                activeProvider
                                    ? hasImageAttachment
                                        ? '输入针对图片的问题，或直接发送…'
                                        : '问我任何问题，或点击左侧拍照识图…'
                                    : mode === 'local'
                                      ? '点击此处前往加载本地模型…'
                                      : t('chat.input.noConnection')
                            }
                            editable={activeProvider}
                            placeholderTextColor={color.text._500}
                            value={newMessage}
                            onChangeText={(text) => {
                                setHideOptions(!!text)
                                setNewMessage(text)
                            }}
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
                    </Animated.View>

                    <Animated.View layout={XAxisOnlyTransition}>
                        <TouchableOpacity
                            disabled={
                                (isPreparingAudio && !isGenerating) ||
                                (!canGenerate && !isGenerating) ||
                                !chatId ||
                                (!activeProvider && !isGenerating)
                            }
                            style={{
                                borderRadius: 999,
                                backgroundColor: !activeProvider
                                    ? color.neutral._300
                                    : isGenerating
                                      ? color.error._500
                                      : color.primary._500,
                                padding: 10,
                                shadowColor: color.primary._500,
                                shadowOpacity: activeProvider ? 0.28 : 0,
                                shadowRadius: 8,
                                shadowOffset: { width: 0, height: 3 },
                            }}
                            onPress={isGenerating ? abortResponse : handleSend}>
                            {isPreparingAudio && !isGenerating ? (
                                <ThemedSpinner
                                    size={22}
                                    color={getContrastingColor(color.primary._500)}
                                />
                            ) : (
                                <MaterialIcons
                                    name={isGenerating ? 'stop' : 'arrow-upward'}
                                    color={
                                        isGenerating
                                            ? '#FFFFFF'
                                            : activeProvider
                                              ? getContrastingColor(color.primary._500)
                                              : color.text._500
                                    }
                                    size={22}
                                />
                            )}
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </LiquidGlassSurface>
        </Pressable>
    )
}

export default ChatInput
