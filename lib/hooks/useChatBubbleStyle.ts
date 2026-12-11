import type { ViewStyle } from 'react-native'

import { getShadowColor } from '@lib/theme/contrast'
import { Theme } from '@lib/theme/ThemeManager'

export const useChatBubbleStyle = (isUser = false): ViewStyle => {
    const { color } = Theme.useTheme()
    const bubble = isUser ? color.chat.user : color.chat.character
    const isDark = color.mode === 'dark'
    return {
        backgroundColor: bubble.background,
        borderColor: bubble.border,
        borderWidth: 1,
        minHeight: 40,
        borderRadius: 18,
        paddingVertical: 3,
        shadowColor: getShadowColor(color.shadow),
        boxShadow: [
            {
                offsetX: 0,
                offsetY: 3,
                spreadDistance: 0,
                color: isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(15, 23, 42, 0.045)',
                blurRadius: 10,
            },
        ],
    }
}
