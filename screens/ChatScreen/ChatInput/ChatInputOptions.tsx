import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import GuideTarget from '@components/guides/GuideTarget'
import ContextMenu from '@components/views/ContextMenu'
import ContextUsage from '@components/views/ContextUsage'
import Drawer from '@components/views/Drawer'
import { Chats } from '@lib/state/chat'
import { useSummaryPanelState } from '@lib/summaries/panelState'
import { Theme } from '@lib/theme/ThemeManager'

type ChatOptionsProps = {
    disabled: boolean
}

const ChatOptions: React.FC<ChatOptionsProps> = ({ disabled }) => {
    const { t } = useTranslation()
    const router = useRouter()
    const { color } = Theme.useTheme()
    const isDark = color.mode === 'dark'
    // The percentage-based graph follows the action rows instead of sizing the menu.
    const [optionsWidth, setOptionsWidth] = useState(0)
    const chatId = Chats.useChatState((state) => state.id)
    const openSummaries = useSummaryPanelState((state) => state.open)
    const setShow = Drawer.useDrawerStore((state) => state.setShow)

    const setShowChat = (b: boolean) => {
        setShow(Drawer.ID.CHATLIST, b)
    }

    return (
        <ContextMenu disabled={disabled} placement="top">
            <GuideTarget id="chat.options">
                <ContextMenu.Trigger>
                    <View
                        style={{
                            width: 34,
                            height: 34,
                            borderRadius: 17,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: isDark
                                ? 'rgba(255, 255, 255, 0.08)'
                                : 'rgba(15, 23, 42, 0.06)',
                            opacity: disabled ? 0.45 : 1,
                        }}>
                        <MaterialIcons name="tune" size={18} color={color.text._200} />
                    </View>
                </ContextMenu.Trigger>
            </GuideTarget>
            <ContextMenu.Body>
                <View style={{ width: optionsWidth, alignSelf: 'flex-start' }}>
                    <ContextUsage compact />
                </View>
                <ContextMenu.Divider />
                <View
                    style={{ alignSelf: 'flex-start' }}
                    onLayout={(event) =>
                        setOptionsWidth(Math.ceil(event.nativeEvent.layout.width))
                    }>
                    <ContextMenu.Button
                        closeOnPress={false}
                        onPress={(close) => {
                            close()
                            router.push('/models')
                        }}
                        label="切换模型与视觉"
                        icon="branches"
                    />
                    <ContextMenu.Button
                        label={t('summary.title')}
                        icon="file-text"
                        disabled={chatId === undefined}
                        onPress={() => {
                            if (chatId !== undefined) openSummaries(chatId)
                        }}
                    />
                    <ContextMenu.Button
                        onPress={() => {
                            setShowChat(true)
                        }}
                        label={t('chat.input.actions.chatHistory')}
                        icon="message"
                    />
                </View>
            </ContextMenu.Body>
        </ContextMenu>
    )
}

export default ChatOptions
