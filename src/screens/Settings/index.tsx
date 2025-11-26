import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
} from "react-native";
import { Icon } from "react-native-paper";
import { AppColor, AppFontFamily } from "../../theme";
import { showToast } from "../../store/toast";
import { useDispatch, useSelector } from "react-redux";
import { setVoicemailState } from "../../store/voice/voicemailSlice";
import { State } from "../../store/app";
import { Switch } from "react-native-switch";
import { appendDialerDataToUser } from "../../store/appUser";
import { defaultUrl } from "../../util/fetch";

// Custom component interfaces
interface CustomTextProps {
  children: React.ReactNode;
  style?: any;
  variant?: "title" | "body" | "caption" | "section";
}
interface SettingsRowProps {
  title: string;
  subtitle?: string;
  rightElement?: "arrow" | "switch" | "text";
  rightText?: string;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  onPress?: () => void;
  style?: any;
  disabled?: boolean;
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
  variant = "body",
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case "title":
        return styles.titleText;
      case "caption":
        return styles.captionText;
      case "section":
        return styles.sectionText;
      default:
        return styles.bodyText;
    }
  };

  return <Text style={[getVariantStyle(), style]}>{children}</Text>;
};

// Reusable Settings Row Component
const SettingsRow: React.FC<SettingsRowProps> = ({
  title,
  subtitle,
  rightElement = "arrow",
  rightText,
  switchValue = false,
  onSwitchChange,
  onPress,
  style,
  disabled = false,
}) => {
  const renderRightElement = () => {
    switch (rightElement) {
      case "switch":
        return (
          <Switch
            value={switchValue}
            disabled={disabled}
            //@ts-ignore
            onValueChange={() => onSwitchChange(!switchValue)}
            backgroundInactive={AppColor.greyCCC}
            backgroundActive={AppColor.greenPastel}
            circleInActiveColor={AppColor.white}
            circleActiveColor={AppColor.white}
            circleSize={23}
            barHeight={25}
            switchWidthMultiplier={2}
            switchBorderRadius={20}
            // switchLeftPx={2}
            // switchRightPx={2}
            renderActiveText={false}
            renderInActiveText={false}
            circleBorderWidth={0}
          />
        );
      case "text":
        return (
          <View style={styles.rightTextContainer}>
            <CustomText variant="body" style={styles.rightText}>
              {rightText}
            </CustomText>
            <CustomText style={styles.arrowText}>
              <Icon size={20} source={"chevron-right"} />
            </CustomText>
          </View>
        );
      default:
        return (
          <CustomText style={styles.arrowText}>
            <Icon size={20} source={"chevron-right"} />
          </CustomText>
        );
    }
  };

  const handleRowPress = () => {
    if (rightElement !== "switch" && onPress && !disabled) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      style={[styles.settingsRow, style]}
      onPress={handleRowPress}
      activeOpacity={rightElement === "switch" ? 1 : 0.7}
      disabled={disabled}
    >
      <View style={styles.leftContent}>
        <CustomText
          variant="body"
          style={[styles.rowTitle, disabled ? styles.disable_title : ""]}
        >
          {title}
        </CustomText>
        {subtitle && (
          <CustomText
            variant="caption"
            style={[styles.rowSubtitle, disabled && styles.disabledSubtitle]}
          >
            {subtitle}
          </CustomText>
        )}
      </View>
      <View style={styles.rightContent}>{renderRightElement()}</View>
    </TouchableOpacity>
  );
};

// Settings Section Component
const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  children,
  style,
}) => {
  return (
    <View style={[styles.section, style]}>
      {title && (
        <CustomText variant="section" style={styles.sectionHeader}>
          {title}
        </CustomText>
      )}
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
};

// Main Settings Screen Component
const SettingsScreen: React.FC = () => {
  const dispatch = useDispatch();
  const voicemailEnabled = useSelector(
    (state: State) => state.voice.voicemail.enabled
  );
  const userData = useSelector((state: State) => state.appUser.userData);
  const [aiAssistantEnabled, setAIAssistantEnabled] = useState<boolean>(
    !!userData?.client?.aiCustomerSupportEnabled || false
  );
  const [hasOnboarding, setHasOnboarding] = useState<boolean>(false);
  const [isCheckingOnboarding, setIsCheckingOnboarding] =
    useState<boolean>(true);

  useEffect(() => {
    const checkOnboardingAndSetInitialState = async () => {
      const clientId = userData?.client?.id;

      if (!clientId) {
        setIsCheckingOnboarding(false);
        return;
      }

      try {
        // Check if AI support/onboarding is available
        const supportCheck = await fetch(
          `https://aidev.blingwebsocket.com/ai/support?clientId=${clientId}`
        );
        const supportData = await supportCheck.json();

        const onboardingEnabled = supportCheck.ok;
        setHasOnboarding(onboardingEnabled);
        const hasAccountPlan = !!userData?.client?.accountPlan;
        const initialAIState =
          onboardingEnabled &&
          hasAccountPlan &&
          !!userData?.client?.aiCustomerSupportEnabled;
        setAIAssistantEnabled(initialAIState);

        // Set initial AI assistant state only if onboarding is available and user has account plan
      } catch (error) {
        console.error("Error checking onboarding:", error);
        setHasOnboarding(false);
        setAIAssistantEnabled(false);
      } finally {
        setIsCheckingOnboarding(false);
      }
    };

    checkOnboardingAndSetInitialState();
  }, [
    userData?.client?.id,
    userData?.client?.accountPlan,
    userData?.client?.aiCustomerSupportEnabled,
  ]);

  const handleWifiCallingChange = async (value: boolean) => {
    dispatch(setVoicemailState(value));
    //   try {
    //     const formData = new FormData();
    //     formData.append("status", value ? "online" : "offline");
    //     formData.append("operatorId", "5953");
    //     formData.append("operatorName", "Bling Manager");
    //     formData.append("clientId", `${userData.clientId}`);
    //     formData.append("provider", "twilio");
    //     formData.append("reason", "");
    //     formData.append("worker", `${userData.client.workerId}`);

    //     const response = await fetch(
    //       "https://www.bling-center.com/platform/extend/update/voicemail",
    //       {
    //         method: "POST",
    //         body: formData,
    //       }
    //     );

    //     if (!response.ok) throw new Error("API request failed");

    //     dispatch(
    //       showToast({
    //         message: `VoiceMail turned ${value ? "ON" : "OFF"}`,
    //         visible: true,
    //       })
    //     );
    //   } catch (error) {
    //     console.error("API error:", error);
    //     dispatch(
    //       showToast({
    //         message: "Failed to update VoiceMail",
    //         visible: true,
    //       })
    //     );
    //   }
  };
  const handleAIAssistantChange = async (value: boolean) => {
    const clientId = userData?.client?.id;
    // 🔒 Check: Plan Availability
    if (!userData?.client?.accountPlan) {
      dispatch(
        showToast({
          message: "AI Assistant not available without a plan.",
          visible: true,
        })
      );
      return;
    }

    // 🔒 Check: Onboarding Enabled
    if (!hasOnboarding) {
      dispatch(
        showToast({
          message: "First, make onboarding available.",
          visible: true,
        })
      );
      return;
    }

    try {
      setAIAssistantEnabled(value);
      const formData = new FormData();
      formData.append("clientId", `${clientId}`);
      formData.append("enabled", value ? "true" : "false");
      formData.append(
        "operatorName",
        userData.agentName || userData.name || "Unknown"
      );
      formData.append("operatorId", `${userData.agentId}`);

      const enableRes = await fetch(
        "https://aidev.blingwebsocket.com/ai/support/enable",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!enableRes.ok)
        throw new Error("Failed to update AI assistant setting");

      try {
        dispatch(
          showToast({
            message: `AI Assistant turned ${value ? "ON" : "OFF"}`,
            visible: true,
          })
        );
        const refreshRes = await fetch(
          `${defaultUrl}/platform/extend/client?clientId=${clientId}`
        );
        if (!refreshRes.ok) throw new Error(`Status: ${refreshRes.status}`);
        const updatedClient = await refreshRes.json();
        dispatch(appendDialerDataToUser(updatedClient));
      } catch (err) {
        console.error("❌ Error loading dialer features:", err);
      }
    } catch (error) {
      console.error("API error:", error);
      setAIAssistantEnabled(!value);
      dispatch(
        showToast({
          message: "Failed to update AI Assistant",
          visible: true,
        })
      );
    }
  };
  const isAIAssistantDisabled =
    !hasOnboarding || !userData?.client?.accountPlan || isCheckingOnboarding;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <SettingsSection>
          {voicemailEnabled !== null && (
            <SettingsRow
              title="VoiceMail"
              rightElement="switch"
              switchValue={
                typeof voicemailEnabled === "boolean" ? voicemailEnabled : false
              }
              onSwitchChange={handleWifiCallingChange}
            />
          )}
          <SettingsRow
            title="AI Assistant"
            subtitle={
              isAIAssistantDisabled
                ? !userData?.client?.accountPlan
                  ? "Requires account plan to enable"
                  : isCheckingOnboarding
                  ? "Checking onboarding..."
                  : "Onboarding not available"
                : undefined
            }
            rightElement="switch"
            switchValue={aiAssistantEnabled}
            onSwitchChange={handleAIAssistantChange}
            disabled={isAIAssistantDisabled}
          />
        </SettingsSection>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColor.iosBackground,
  },
  content: {
    paddingVertical: 20,
  },

  // Text Styles
  titleText: {
    fontSize: 17,
    fontWeight: "600",
    color: AppColor.black,
  },
  bodyText: {
    fontSize: 15,
    fontWeight: "400",
    color: AppColor.black,
  },
  captionText: {
    fontSize: 13,
    fontWeight: "400",
    color: AppColor.iosGray,
    lineHeight: 18,
  },
  sectionText: {
    fontSize: 13,
    fontWeight: "400",
    color: AppColor.iosGray,
    textTransform: "uppercase",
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
    overflow: "hidden",
    gap: 10,
  },
  disable_title: {
    opacity: 0.5,
  },
  // Settings Row Styles
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    borderBottomWidth: 0.5,
    borderBottomColor: AppColor.iosGrayLight,
    backgroundColor: AppColor.white,
    borderRadius: 10,
  },
  disabledSubtitle: {
    color: AppColor.amber600, // amber-600 or warning-like
    fontStyle: "italic",
  },
  leftContent: {
    flex: 1,
    paddingRight: 12,
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowTitle: {
    marginBottom: 2,
    fontFamily: AppFontFamily.INTER_MEDIUM,
    fontSize: 14,
  },
  rowSubtitle: {
    marginTop: 2,
  },
  rightTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rightText: {
    color: AppColor.iosGray,
    marginRight: 8,
  },
  arrowText: {
    fontSize: 17,
    color: AppColor.iosGrayMuted,
    fontWeight: "400",
  },
  highlightedRow: {
    backgroundColor: AppColor.lightErrorBg,
  },
  disabledRow: {
    opacity: 0.6,
    backgroundColor: AppColor.grayF8,
  },
  disabledText: {
    color: AppColor.iosGrayMuted,
  },

  // Enhanced Custom Switch Styles
  switchContainer: {
    width: 51,
    height: 31,
    justifyContent: "center",
    alignItems: "center",
  },
  switchTrack: {
    width: 51,
    height: 31,
    borderRadius: 15.5,
    justifyContent: "center",
    paddingHorizontal: 2,
    position: "relative",
  },
  switchThumb: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    backgroundColor: AppColor.white,
    position: "absolute",
    left: 2,
    shadowColor: AppColor.black,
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
