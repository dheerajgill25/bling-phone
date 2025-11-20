import { StyleSheet } from 'react-native';
import { AppColor } from '../../../theme';



export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColor.ghostWhiteTwo,
        width: '100%',
        gap: 15,
    },
    content: {
        marginTop: 15,
        paddingHorizontal: 24,
    },
    contentContainer: {
        paddingHorizontal: 12,
        paddingVertical: 24,
        backgroundColor: AppColor.white,
        gap: 6,
        borderTopLeftRadius: 24.67,
        borderTopRightRadius: 24.67,
        borderBottomRightRadius: 18.5,
        borderBottomLeftRadius: 18.5,
        height: "100%"
    },
    flatListContainer: {
        gap: 6,
    },

    // Skeleton styles
    skeletonItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 20,
        backgroundColor: AppColor.ghostWhiteTwo,
        borderRadius: 18,
        justifyContent: 'space-between',
    },
    skeletonLeftRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    skeletonAvatar: {
        width: 37,
        height: 37,
        borderRadius: 50,
        backgroundColor: AppColor.lightSilvertwo,
    },
    skeletonCenter: {
        flexDirection: 'column',
        gap: 6,
        flex: 1,
    },
    skeletonLineLg: {
        height: 16,
        borderRadius: 8,
        backgroundColor: AppColor.lightSilvertwo,
        width: '60%',
    },
    skeletonLineSm: {
        height: 12,
        borderRadius: 6,
        backgroundColor: AppColor.lightSilvertwo,
        width: '40%',
    },
    skeletonTimeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    skeletonIcon: {
        width: 15,
        height: 15,
        borderRadius: 8,
        backgroundColor: AppColor.lightSilvertwo,
    },
    skeletonTime: {
        height: 12,
        borderRadius: 6,
        backgroundColor: AppColor.lightSilvertwo,
        width: '35%',
    },
    skeletonInfoBtn: {
        width: 20,
        height: 20,
        borderRadius: 12,
        backgroundColor: AppColor.lightSilvertwo,
    },

    shimmerBase: {
        backgroundColor: AppColor.lightSilvertwo,
        overflow: 'hidden',
        position: 'relative',
    },
    shimmerHighlight: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 120,
        backgroundColor: 'rgba(255,255,255,0.35)',
    },
    secondry: {
        backgroundColor: AppColor.SunsetOrange,
        borderColor: "transparent",
    },
    blueOutline: {
        backgroundColor: "transparent",
        color: AppColor.blueRYB
    }
});
