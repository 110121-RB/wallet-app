import Button from "@/components/Button";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { verticalScale } from "@/utils/styling";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

const Welcome = () => {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWideWeb = Platform.OS === "web" && width >= 768;

  return (
    <ScreenWrapper>
      <View style={[styles.container, isWideWeb && styles.webContainer]}>
        {/* login button & image*/}
        <View style={isWideWeb && styles.webHero}>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/login")}
            style={[styles.loginButton, isWideWeb && styles.webLoginButton]}
          >
            <Typo
              fontWeight={"500"}
              style={isWideWeb ? styles.webSignIn : undefined}
            >
              Sign in
            </Typo>
          </TouchableOpacity>

          <Animated.Image
            entering={FadeIn.duration(500)}
            source={require("../../assets/images/wlc2pig.png")}
            style={[styles.welcomeImage, isWideWeb && styles.webWelcomeImage]}
            resizeMode="contain"
          />
        </View>

        {/* footer */}
        <View style={[styles.footer, isWideWeb && styles.webFooter]}>
          <Animated.View
            entering={FadeInDown.duration(1000).springify().damping(12)}
            style={{ alignItems: "center" }}
          >
            <Typo
              size={30}
              fontWeight={"800"}
              style={isWideWeb ? styles.webHeadline : undefined}
            >
              Always take control
            </Typo>
            <Typo
              size={30}
              fontWeight={"800"}
              style={isWideWeb ? styles.webHeadline : undefined}
            >
              of your finances
            </Typo>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.duration(1000)
              .delay(100)
              .springify()
              .damping(12)}
            style={{ alignItems: "center", gap: 2 }}
          >
            <Typo
              size={17}
              color={colors.textLight}
              style={isWideWeb ? styles.webBodyText : undefined}
            >
              Finances must be arranged to set a better
            </Typo>
            <Typo
              size={17}
              color={colors.textLight}
              style={isWideWeb ? styles.webBodyText : undefined}
            >
              lifestyle in future
            </Typo>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.duration(1000)
              .delay(200)
              .springify()
              .damping(12)}
            style={styles.buttonContainer}
          >
            <Button onPress={() => router.push("/(auth)/register")}>
              <Typo
                size={22}
                fontWeight={"600"}
                color={colors.neutral900}
                style={isWideWeb ? styles.webButtonText : undefined}
              >
                Get Started
              </Typo>
            </Button>
          </Animated.View>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacingY._7,
    justifyContent: "space-between",
  },
  welcomeImage: {
    width: "100%",
    height: verticalScale(300),
    alignSelf: "center",
    marginTop: verticalScale(100),
  },
  loginButton: {
    alignSelf: "flex-end",
    marginRight: spacingX._20,
  },
  footer: {
    backgroundColor: colors.neutral900,
    alignItems: "center",
    paddingTop: verticalScale(30),
    paddingBottom: verticalScale(45),
    gap: spacingY._20,
    shadowColor: "white",
    shadowOffset: {
      width: 0,
      height: -10,
    },
    shadowOpacity: 0.15,
    shadowRadius: 25,
    elevation: 10,
  },
  buttonContainer: {
    width: "100%",
    paddingHorizontal: spacingX._25,
  },
  webContainer: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingHorizontal: 32,
  },
  webHero: {
    flexShrink: 1,
  },
  webLoginButton: {
    marginRight: 0,
  },
  webSignIn: {
    fontSize: 18,
    lineHeight: 24,
  },
  webWelcomeImage: {
    width: "100%",
    maxWidth: 520,
    height: 360,
    marginTop: 32,
  },
  webFooter: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingTop: 24,
    paddingBottom: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  webHeadline: {
    fontSize: 30,
    lineHeight: 38,
  },
  webBodyText: {
    fontSize: 17,
    lineHeight: 24,
  },
  webButtonText: {
    fontSize: 22,
    lineHeight: 28,
  },
});
