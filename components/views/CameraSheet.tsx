import MaterialIcons from '@react-native-vector-icons/material-icons/static'
import {
    type CameraCapturedPicture,
    type CameraType,
    CameraView,
    type FlashMode,
    useCameraPermissions,
} from 'expo-camera'
import { useRef, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

import { LiquidGlassButton, LiquidGlassSurface } from '@components/liquid-glass'
import { Theme } from '@lib/theme/ThemeManager'

import BottomSheet, { BottomSheetRef } from './BottomSheet'

interface CameraSheetProps {
    ref: BottomSheetRef
    onTakePicture: (picture: CameraCapturedPicture) => void
}

const CameraSheet: React.FC<CameraSheetProps> = ({ ref, onTakePicture }) => {
    const cameraRef = useRef<CameraView>(null)
    const { color, fontSize } = Theme.useTheme()
    const [permission, requestPermission] = useCameraPermissions()
    const [facing, setFacing] = useState<CameraType>('back')
    const [flash, setFlash] = useState<FlashMode>('auto')
    const [capturing, setCapturing] = useState(false)

    const handleTakePicture = async () => {
        const camera = cameraRef.current
        if (!camera || capturing) return
        try {
            setCapturing(true)
            const picture = await camera.takePictureAsync({ quality: 0.72 })
            if (!picture) return
            onTakePicture(picture)
            ref.current?.close()
        } finally {
            setCapturing(false)
        }
    }

    const cycleFlash = () => {
        setFlash((prev) => (prev === 'auto' ? 'on' : prev === 'on' ? 'off' : 'auto'))
    }

    const toggleFacing = () => {
        setFacing((prev) => (prev === 'back' ? 'front' : 'back'))
    }

    const flashIcon =
        flash === 'on' ? 'flash-on' : flash === 'off' ? 'flash-off' : 'flash-auto'

    return (
        <BottomSheet
            ref={ref}
            sheetStyle={{ flex: 1, maxHeight: '86%', justifyContent: 'space-between' }}
            bodyContainerStyle={{
                paddingHorizontal: 14,
                paddingVertical: 14,
                flex: 1,
                justifyContent: 'space-between',
            }}>
            {!permission?.granted ? (
                <View style={styles.permissionBox}>
                    <LiquidGlassSurface
                        radius={24}
                        variant="elevated"
                        contentStyle={styles.permissionCard}>
                        <MaterialIcons
                            name="photo-camera"
                            size={44}
                            color={color.primary._500}
                        />
                        <Text
                            style={{
                                color: color.text._100,
                                fontSize: fontSize.xl,
                                fontWeight: '700',
                                textAlign: 'center',
                            }}>
                            需要相机权限以拍照识图
                        </Text>
                        <Text
                            style={{
                                color: color.text._400,
                                fontSize: fontSize.m,
                                textAlign: 'center',
                                lineHeight: 20,
                            }}>
                            照片仅在手机本地进行端侧视觉推理，不会上传到云端服务器。
                        </Text>
                        <LiquidGlassButton
                            variant="tinted"
                            label="允许使用相机"
                            onPress={() => void requestPermission()}
                            style={{ marginTop: 6 }}
                        />
                    </LiquidGlassSurface>
                </View>
            ) : (
                <View style={styles.cameraContainer}>
                    <CameraView
                        ref={cameraRef}
                        facing={facing}
                        flash={flash}
                        autofocus="on"
                        mode="picture"
                        style={styles.preview}
                    />
                    <View style={styles.topControls}>
                        <LiquidGlassButton
                            radius={999}
                            onPress={() => ref.current?.close()}
                            contentStyle={styles.circleBtn}>
                            <MaterialIcons name="close" size={20} color={color.text._100} />
                        </LiquidGlassButton>
                        <View style={styles.rightControls}>
                            <LiquidGlassButton
                                radius={999}
                                onPress={cycleFlash}
                                contentStyle={styles.circleBtn}>
                                <MaterialIcons name={flashIcon} size={20} color={color.text._100} />
                            </LiquidGlassButton>
                            <LiquidGlassButton
                                radius={999}
                                onPress={toggleFacing}
                                contentStyle={styles.circleBtn}>
                                <MaterialIcons
                                    name="flip-camera-android"
                                    size={20}
                                    color={color.text._100}
                                />
                            </LiquidGlassButton>
                        </View>
                    </View>
                    <View style={styles.bottomBar}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            disabled={capturing}
                            onPress={() => void handleTakePicture()}
                            style={[
                                styles.shutterOuter,
                                { borderColor: 'rgba(255, 255, 255, 0.92)' },
                            ]}>
                            <View
                                style={[
                                    styles.shutterInner,
                                    {
                                        backgroundColor: capturing
                                            ? color.primary._400
                                            : '#FFFFFF',
                                    },
                                ]}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </BottomSheet>
    )
}

const styles = StyleSheet.create({
    permissionBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    permissionCard: {
        padding: 24,
        alignItems: 'center',
        rowGap: 12,
    },
    cameraContainer: {
        flex: 1,
        borderRadius: 22,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#000000',
    },
    preview: {
        flex: 1,
    },
    topControls: {
        position: 'absolute',
        top: 14,
        left: 14,
        right: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    rightControls: {
        flexDirection: 'row',
        columnGap: 10,
    },
    circleBtn: {
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 22,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    shutterOuter: {
        width: 74,
        height: 74,
        borderRadius: 37,
        borderWidth: 4,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
    },
    shutterInner: {
        width: 58,
        height: 58,
        borderRadius: 29,
    },
})

export default CameraSheet
