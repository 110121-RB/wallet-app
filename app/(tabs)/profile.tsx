import Header from "@/components/Header";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { AuthContext } from "@/contexts/authContext";
import { useLanguage } from "@/contexts/languageContext";
import { AppLanguage, languageNames } from "@/locales/translations";
import { getProfileImage } from "@/services/imageService";
import { accountOptionType } from "@/types";
import { verticalScale } from "@/utils/styling";
import { Image } from "expo-image";
import { router, useRouter } from "expo-router";
import * as Icons from "phosphor-react-native";
import React from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

const Profile = () => {
  const authContext = React.useContext(AuthContext);
  const user = authContext?.user;
  const route = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const accountOptions: accountOptionType[] = [
    {
      title: t("profile.edit"),
      icon: <Icons.UserIcon size={26} color={colors.white} weight="fill" />,
      routeName: "/(modals)/profileModal",
      bgColor: "#6366f1",
    },
    {
      title: t("profile.settings"),
      icon: <Icons.GearSixIcon size={26} color={colors.white} weight="fill" />,
      // routeName: "/(modals)/profileModal",
      bgColor: "#059669",
    },
    {
      title: t("profile.privacy"),
      icon: <Icons.LockIcon size={26} color={colors.white} weight="fill" />,
      // routeName: "/(modals)/profileModal",
      bgColor: colors.neutral600,
    },
    {
      title: t("profile.logout"),
      icon: <Icons.PowerIcon size={26} color={colors.white} weight="fill" />,
      bgColor: "#e11d48",
    },
  ];

  const handleLogout = async () => {
    if (!authContext) {
      return;
    }

    try {
      console.log("===== LOGOUT START =====");

      await authContext.logout();

      console.log("===== LOGOUT SUCCESS =====");

      route.replace("/(auth)/welcome");
    } catch (error: any) {
      console.error("Logout error:", error);

      const message = error?.message ?? "Unable to logout. Please try again.";

      if (Platform.OS === "web") {
        window.alert(message);
      } else {
        Alert.alert("Logout failed", message);
      }
    }
  };

  const showLogoutAlert = () => {
    // Web / Vercel
    if (Platform.OS === "web") {
      const confirmed = window.confirm(t("profile.confirm"));

      if (confirmed) {
        void handleLogout();
      }

      return;
    }

    // Expo iOS / Android
    Alert.alert(t("profile.logout"), t("profile.confirm"), [
      {
        text: t("common.cancel"),
        style: "cancel",
      },
      {
        text: t("profile.logout"),
        style: "destructive",
        onPress: () => {
          void handleLogout();
        },
      },
    ]);
  };

  const handlePress = (item: accountOptionType) => {
    if (item.title === t("profile.logout")) {
      showLogoutAlert();
      return;
    }

    if (item.routeName) router.push(item.routeName);
  };
  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <Header title={t("profile.title")} style={{ marginVertical: spacingY._10 }} />
        {/* userinfo */}
        <View style={styles.userInfo}>
          {/* avatar */}
          <View>
            {/* user image */}
            <Image
              source={getProfileImage(user?.image)}
              style={styles.avatar}
              contentFit="cover"
              transition={100}
            />
          </View>
          {/* name & email */}
          <View style={styles.nameContainer}>
            <Typo size={24} fontWeight={"600"} color={colors.neutral100}>
              {user?.name}
            </Typo>
            <Typo size={15} color={colors.neutral400}>
              {user?.email}
            </Typo>
          </View>
        </View>
        <View style={styles.languageSection}>
          <Typo size={15} fontWeight="600">{t("profile.language")}</Typo>
          <View style={styles.languageRow}>
            {(Object.keys(languageNames) as AppLanguage[]).map((item) => (
              <TouchableOpacity
                key={item}
                onPress={() => void setLanguage(item)}
                style={[styles.languageButton, language === item && styles.languageButtonActive]}
              >
                <Typo
                  size={13}
                  fontWeight="600"
                  color={language === item ? colors.black : colors.neutral200}
                >
                  {languageNames[item]}
                </Typo>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {/* account opption */}
        <View style={styles.accountOptions}>
          {accountOptions.map((item, index) => {
            return (
              <Animated.View
                key={index.toString()}
                entering={FadeInDown.delay(index * 50)
                  .springify()
                  .damping(14)}
                style={styles.listItem}
              >
                <TouchableOpacity
                  style={styles.flexRow}
                  onPress={() => handlePress(item)}
                >
                  {/* icon */}
                  <View
                    style={[
                      styles.listIcon,
                      {
                        backgroundColor: item?.bgColor,
                      },
                    ]}
                  >
                    {item.icon && item.icon}
                  </View>
                  <Typo size={16} style={{ flex: 1 }} fontWeight={"500"}>
                    {item.title}
                  </Typo>
                  <Icons.CaretRightIcon
                    size={verticalScale(20)}
                    weight="bold"
                    color={colors.white}
                  />
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacingX._20,
  },
  userInfo: {
    marginTop: verticalScale(30),
    alignItems: "center",
    gap: spacingY._15,
  },
  avatar: {
    alignSelf: "center",
    backgroundColor: colors.neutral300,
    width: verticalScale(135),
    height: verticalScale(135),
    borderRadius: 200,
  },
  editIcon: {
    position: "absolute",
    bottom: 5,
    right: 8,
    elevation: 4,
    padding: 5,
  },
  nameContainer: {
    alignItems: "center",
    gap: verticalScale(4),
  },
  listIcon: {
    height: verticalScale(44),
    width: verticalScale(44),
    borderRadius: radius._15,
    borderCurve: "continuous",
    backgroundColor: colors.neutral500,
    justifyContent: "center",
    alignItems: "center",
  },
  listItem: {
    marginBottom: verticalScale(17),
  },
  accountOptions: {
    marginTop: spacingY._20,
  },
  languageSection: {
    marginTop: spacingY._25,
    gap: spacingY._10,
  },
  languageRow: {
    flexDirection: "row",
    gap: spacingX._7,
  },
  languageButton: {
    flex: 1,
    minHeight: verticalScale(40),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral600,
    borderRadius: radius._10,
  },
  languageButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  flexRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._10,
  },
});
