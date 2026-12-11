import { create } from 'zustand'

import { useChatState } from '../chat/state'

type ChatInputTextStoreProps = {
    text: string
    cameraTrigger: number
    galleryTrigger: number
    setText: (text: string) => void
    clearSubmittedText: (chatId: number, submittedText: string) => void
    triggerCamera: () => void
    triggerGallery: () => void
}

export const useChatInputTextStore = create<ChatInputTextStoreProps>()((set) => ({
    text: '',
    cameraTrigger: 0,
    galleryTrigger: 0,
    setText: (text) => set({ text }),
    clearSubmittedText: (chatId, submittedText) => {
        // Recheck after submission: the user may have switched chats or edited the draft.
        if (useChatState.getState().id !== chatId) return
        set((state) => (state.text === submittedText ? { text: '' } : state))
    },
    triggerCamera: () => set((state) => ({ cameraTrigger: state.cameraTrigger + 1 })),
    triggerGallery: () => set((state) => ({ galleryTrigger: state.galleryTrigger + 1 })),
}))
