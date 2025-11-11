// src/components/UI/AppModalDesign.tsx
import React from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  ImageSourcePropType,
  Image,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AppText from './UI/AppText';
import { AppFontFamily } from '../theme/AppFontFamily';
import { SvgProps } from 'react-native-svg';
import { AppColor } from '../theme';

interface AppModalDesignProps {
  visible: boolean;
  icon?: string;
  iconColor?: string;
  title?: string;
  titleColor?: string;
  message?: string;
  subMessage?: string;
  buttons?: React.ReactNode;
  iconBgColor?: string;
  containerStyle?: ViewStyle;
  onRequestClose?: () => void;
  showCloseIcon?: boolean;
  imageSource?: ImageSourcePropType;
  imageWidth?: number;
  imageHeight?: number;
  SvgIcon?: React.FC<SvgProps>;
}

const AppModalDesign: React.FC<AppModalDesignProps> = ({
  visible,
  icon = 'alert-circle',
  iconColor = '#2C6BED',
  iconBgColor = '#F3F4F6',
  title,
  titleColor,
  message,
  subMessage,
  buttons,
  containerStyle,
  onRequestClose,
  showCloseIcon = false,
  imageSource,
  imageWidth = 40,
  imageHeight = 40,
  SvgIcon,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onRequestClose || (() => { })}
    >
      <TouchableWithoutFeedback onPress={onRequestClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.container, containerStyle]}>
              {showCloseIcon && (
                <TouchableOpacity
                  style={styles.closeIcon}
                  onPress={onRequestClose}
                  hitSlop={{ top: 10, left: 10, bottom: 10, right: 10 }}
                >
                  <Icon name="close-circle-outline" size={22} color="#000" />
                </TouchableOpacity>
              )}

              <View style={[styles.iconCircle]}>
                {SvgIcon && typeof SvgIcon === 'function' ? (
                  <SvgIcon
                    width={imageWidth || 32}
                    height={imageHeight || 32}
                  // fill={iconColor}
                  />
                ) : imageSource ? (
                  <Image
                    source={imageSource}
                    style={{ width: imageWidth, height: imageHeight }}
                    resizeMode="contain"
                  />
                ) : icon ? (
                  <Icon name={icon} size={32} color={iconColor} />
                ) : null}
              </View>
              {title && (
                <AppText variant="title" style={{ textAlign: 'center' }}>
                  {title}
                </AppText>
              )}
              {message && (
                <AppText
                  variant={'body'}
                  color="#344054"
                  style={{ textAlign: 'center' }}
                >
                  {message}
                </AppText>
              )}
              {subMessage && (
                <AppText
                  variant="caption"
                  color={AppColor.gray500}
                  style={styles.subMessage}
                >
                  {subMessage}
                </AppText>
              )}
              <View style={styles.buttonArea}>{buttons}</View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  closeIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
    zIndex: 5,
  },
  overlay: {
    flex: 1,
    backgroundColor: AppColor.RDCColor,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12.33,
    padding: 20,
    width: '85%',
    alignItems: 'center',
  },
  iconCircle: {
    // width: 64,
    // height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  subMessage: {
    textAlign: 'center',
    marginTop: 4,
  },
  buttonArea: {
    marginTop: 16,
    width: '100%',
  },
  image: {
    marginTop: 30,
  },
});

export default AppModalDesign;
