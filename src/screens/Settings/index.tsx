import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  TouchableOpacity,
  Animated,
  PanGestureHandler,
  State,
} from 'react-native';
import { PanGestureHandlerGestureEvent } from 'react-native-gesture-handler';
import CustomSwitch from 'react-native-custom-switch-new';
import { Icon } from 'react-native-paper';
// Custom component interfaces
interface CustomTextProps {
  children: React.ReactNode;
  style?: any;
  variant?: 'title' | 'body' | 'caption' | 'section';
}

interface CustomSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  style?: any;
  disabled?: boolean;
}

interface SettingsRowProps {
  title: string;
  subtitle?: string;
  rightElement?: 'arrow' | 'switch' | 'text';
  rightText?: string;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  onPress?: () => void;
  style?: any;
}

interface SettingsSectionProps {
  title?: string;
  children: React.ReactNode;
  style?: any;
}

// Custom Text Component
const CustomText: React.FC<CustomTextProps> = ({ 
  children, 
  style, 
  variant = 'body' 
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'title':
        return styles.titleText;
      case 'caption':
        return styles.captionText;
      case 'section':
        return styles.sectionText;
      default:
        return styles.bodyText;
    }
  };

  return (
    <Text style={[getVariantStyle(), style]}>
      {children}
    </Text>
  );
};
 
// Reusable Settings Row Component
const SettingsRow: React.FC<SettingsRowProps> = ({
  title,
  subtitle,
  rightElement = 'arrow',
  rightText,
  switchValue = false,
  onSwitchChange,
  onPress,
  style
}) => {
  const renderRightElement = () => {
    switch (rightElement) {
      case 'switch':
        return (
          <CustomSwitch 
            value={switchValue} 
            onSwitch={onSwitchChange || (() => {})} 
            switchBackgroundColor="#ccc"   
  onSwitchBackgroundColor="#90ee90"      
  buttonColor="#fff"                     
  buttonSize={20}
  switchWidth={40}
  switchHeight={25}
  borderRadius={20}
  buttonPadding={2}
          />
        );
      case 'text':
        return (
          <View style={styles.rightTextContainer}>
            <CustomText variant="body" style={styles.rightText}>
              {rightText}
            </CustomText>
            <CustomText style={styles.arrowText}><Icon size={20} source={"chevron-right"} /></CustomText>
          </View>
        );
      default:
        return (
          <CustomText style={styles.arrowText}><Icon size={20} source={"chevron-right"} /></CustomText>
        );
    }
  };

  const handleRowPress = () => {
    if (rightElement !== 'switch' && onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.settingsRow, style]} 
      onPress={handleRowPress}
      activeOpacity={rightElement === 'switch' ? 1 : 0.7}
    >
      <View style={styles.leftContent}>
        <CustomText variant="body" style={styles.rowTitle}>
          {title}
        </CustomText>
        {subtitle && (
          <CustomText variant="caption" style={styles.rowSubtitle}>
            {subtitle}
          </CustomText>
        )}
      </View>
      <View style={styles.rightContent}>
        {renderRightElement()}
      </View>
    </TouchableOpacity>
  );
};

// Settings Section Component
const SettingsSection: React.FC<SettingsSectionProps> = ({ 
  title, 
  children, 
  style 
}) => {
  return (
    <View style={[styles.section, style]}>
      {title && (
        <CustomText variant="section" style={styles.sectionHeader}>
          {title}
        </CustomText>
      )}
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );
};

// Main Settings Screen Component
const SettingsScreen: React.FC = () => {
  const [wifiCalling, setWifiCalling] = React.useState(true);
  const [silenceUnknown, setSilenceUnknown] = React.useState(false);
  const [dialAssist, setDialAssist] = React.useState(true);

  const handleWifiCallingChange = (value: boolean) => {
    setWifiCalling(value);
    console.log('Wi-Fi Calling:', value ? 'ON' : 'OFF');
  };

  const handleSilenceUnknownChange = (value: boolean) => {
    setSilenceUnknown(value);
    console.log('Silence Unknown Callers:', value ? 'ON' : 'OFF');
  };

  const handleDialAssistChange = (value: boolean) => {
    setDialAssist(value);
    console.log('Dial Assist:', value ? 'ON' : 'OFF');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        
        {/* Calls Section */}
        <SettingsSection title="CALLS">
          <SettingsRow
            title="Wi-Fi Calling"
            rightElement="switch"
            switchValue={wifiCalling}
            onSwitchChange={handleWifiCallingChange}
          />
           
        </SettingsSection>
 

      </View>
    </ScrollView>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    paddingVertical: 20,
  },
  
  // Text Styles
  titleText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000000',
  },
  bodyText: {
    fontSize: 15,
    fontWeight: '400',
    color: '#000000',
  },
  captionText: {
    fontSize: 13,
    fontWeight: '400',
    color: '#8E8E93',
    lineHeight: 18,
  },
  sectionText: {
    fontSize: 13,
    fontWeight: '400',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  // Section Styles
  section: {
    marginBottom: 35,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  
  // Settings Row Styles
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    borderBottomWidth: 0.5,
    borderBottomColor: '#C6C6C8',
  },
  leftContent: {
    flex: 1,
    paddingRight: 12,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowTitle: {
    marginBottom: 2,
  },
  rowSubtitle: {
    marginTop: 2,
  },
  rightTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightText: {
    color: '#8E8E93',
    marginRight: 8,
  },
  arrowText: {
    fontSize: 17,
    color: '#C7C7CC',
    fontWeight: '400',
  },
  highlightedRow: {
    backgroundColor: '#FFF3F3',
  },
  
  // Enhanced Custom Switch Styles
  switchContainer: {
    width: 51,
    height: 31,
    justifyContent: 'center',
    alignItems: 'center',
  },
  switchTrack: {
    width: 51,
    height: 31,
    borderRadius: 15.5,
    justifyContent: 'center',
    paddingHorizontal: 2,
    position: 'relative',
  },
  switchThumb: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    backgroundColor: '#FFFFFF',
    position: 'absolute',
    left: 2,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
});

export default SettingsScreen;