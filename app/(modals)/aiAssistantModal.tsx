import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Header from "@/components/Header";
import ModalWrapper from "@/components/ModalWrapper";
import Typo from "@/components/Typo";
import {
  expenseCategoryOptions,
  incomeCategoryOptions,
} from "@/constants/transactionCategories";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { AuthContext } from "@/contexts/authContext";
import { useLanguage } from "@/contexts/languageContext";
import { parseQuickEntry, scanReceipt } from "@/services/ai/aiService";
import { AIParseContext, AITransactionDraft } from "@/services/ai/types";
import { getUserWallets } from "@/services/walletService";
import { WalletType } from "@/types";
import { verticalScale } from "@/utils/styling";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import * as Icons from "phosphor-react-native";
import React, { useCallback, useContext, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const showMessage = (title: string, message: string) => {
  if (Platform.OS === "web") window.alert(`${title}\n${message}`);
  else Alert.alert(title, message);
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "AI processing failed. Please try again.";

const AIAssistantModal = () => {
  const router = useRouter();
  const user = useContext(AuthContext)?.user;
  const { t } = useLanguage();
  const [wallets, setWallets] = useState<WalletType[]>([]);
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<AITransactionDraft | null>(null);
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!user?.uid) return;
      void getUserWallets(user.uid).then((result) => {
        if (result.success) setWallets((result.data ?? []) as WalletType[]);
      });
    }, [user?.uid]),
  );

  const context = useMemo<AIParseContext>(
    () => ({
      currentDate: formatLocalDate(new Date()),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Tokyo",
      walletNames: wallets.map((wallet) => wallet.name),
      incomeCategories: incomeCategoryOptions.map((item) => item.value),
      expenseCategories: expenseCategoryOptions.map((item) => item.value),
    }),
    [wallets],
  );

  const processText = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setDraft(null);
    try {
      setDraft(await parseQuickEntry(text, context));
    } catch (error) {
      showMessage("AI Quick Entry", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const selectReceipt = async (camera: boolean) => {
    if (loading) return;
    if (camera) {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        showMessage("Camera permission", "Camera access is required to scan a receipt.");
        return;
      }
    }

    const result = camera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          base64: true,
          quality: 0.65,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          base64: true,
          quality: 0.65,
        });

    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset?.base64) {
      showMessage("Receipt Scanner", "The selected image could not be read.");
      return;
    }

    setReceiptUri(asset.uri);
    setDraft(null);
    setLoading(true);
    try {
      setDraft(
        await scanReceipt(
          {
            base64: asset.base64,
            mimeType: asset.mimeType || "image/jpeg",
          },
          context,
        ),
      );
    } catch (error) {
      showMessage("Receipt Scanner", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const reviewDraft = () => {
    if (!draft?.type || !draft.amount || !draft.transactionDate) {
      showMessage(
        "More information needed",
        "Please update your request so the amount, type, and transaction date are clear.",
      );
      return;
    }

    const matchedWallet = wallets.find((wallet) => wallet.name === draft.walletName);
    router.push({
      pathname: "/(modals)/transactionModal",
      params: {
        type: draft.type,
        amount: String(draft.amount),
        category: draft.category ?? undefined,
        walletId: matchedWallet?.id,
        name:
          draft.merchantName ||
          draft.description ||
          (draft.type === "expense" ? "Expense" : "Income"),
        description: draft.description ?? undefined,
        transactionDate: draft.transactionDate,
      },
    });
  };

  return (
    <ModalWrapper>
      <View style={styles.container}>
        <Header title={t("ai.title")} leftIcon={<BackButton />} />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.providerBadge}>
            <Icons.SparkleIcon size={18} color={colors.primary} weight="fill" />
            <Typo size={13} color={colors.neutral200}>{t("ai.provider")}</Typo>
          </View>

          <View style={styles.card}>
            <Typo size={18} fontWeight="700">{t("ai.quickEntry")}</Typo>
            <Typo size={13} color={colors.neutral400}>
              {t("ai.help")}
            </Typo>
            <TextInput
              style={styles.textArea}
              multiline
              textAlignVertical="top"
              placeholder={t("ai.placeholder")}
              placeholderTextColor={colors.neutral500}
              value={text}
              onChangeText={setText}
              editable={!loading}
            />
            <Button onPress={processText} loading={loading}>
              <Typo color={colors.black} fontWeight="700">{t("ai.analyze")}</Typo>
            </Button>
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Typo size={12} color={colors.neutral500}>{t("ai.scanDivider")}</Typo>
            <View style={styles.divider} />
          </View>

          <View style={styles.receiptActions}>
            <Pressable style={styles.secondaryButton} onPress={() => selectReceipt(true)}>
              <Icons.CameraIcon size={22} color={colors.primary} />
              <Typo fontWeight="600">{t("ai.camera")}</Typo>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => selectReceipt(false)}>
              <Icons.ImageIcon size={22} color={colors.primary} />
              <Typo fontWeight="600">{t("ai.library")}</Typo>
            </Pressable>
          </View>

          {receiptUri && <Image source={{ uri: receiptUri }} style={styles.receiptImage} />}

          {draft && (
            <View style={styles.previewCard}>
              <View style={styles.previewHeader}>
                <Typo size={18} fontWeight="700">{t("ai.preview")}</Typo>
                <Typo size={13} color={colors.neutral400}>
                  {Math.round(draft.confidence * 100)}% {t("ai.confidence")}
                </Typo>
              </View>
              <PreviewRow label={t("ai.type")} value={draft.type} />
              <PreviewRow
                label={t("ai.amount")}
                value={draft.amount ? `¥${draft.amount.toLocaleString()}` : null}
              />
              <PreviewRow label={t("ai.date")} value={draft.transactionDate} />
              <PreviewRow label={t("ai.category")} value={draft.category} />
              <PreviewRow label={t("ai.wallet")} value={draft.walletName} />
              <PreviewRow label={t("ai.merchant")} value={draft.merchantName} />
              <PreviewRow label={t("ai.description")} value={draft.description} />

              {draft.clarificationQuestions.length > 0 && (
                <View style={styles.warning}>
                  <Typo color="#fbbf24" fontWeight="700">{t("ai.review")}</Typo>
                  {draft.clarificationQuestions.map((question) => (
                    <Typo key={question} size={13} color={colors.neutral200}>
                      • {question}
                    </Typo>
                  ))}
                </View>
              )}

              <Button onPress={reviewDraft}>
                <Typo color={colors.black} fontWeight="700">{t("ai.reviewSave")}</Typo>
              </Button>
              <Typo size={12} color={colors.neutral500} style={{ textAlign: "center" }}>
                {t("ai.notSaved")}
              </Typo>
            </View>
          )}
        </ScrollView>
      </View>
    </ModalWrapper>
  );
};

const PreviewRow = ({ label, value }: { label: string; value?: string | null }) => {
  const { t } = useLanguage();
  return (
    <View style={styles.previewRow}>
      <Typo size={13} color={colors.neutral400}>{label}</Typo>
      <Typo size={14} fontWeight="600">{value || t("ai.notIdentified")}</Typo>
    </View>
  );
};

export default AIAssistantModal;

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacingX._20 },
  content: { gap: spacingY._20, paddingTop: spacingY._15, paddingBottom: spacingY._40 },
  providerBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._7,
    paddingHorizontal: spacingX._12,
    paddingVertical: spacingY._7,
    borderRadius: radius._20,
    backgroundColor: colors.neutral700,
  },
  card: { gap: spacingY._12, padding: spacingX._15, borderRadius: radius._17, backgroundColor: colors.neutral900 },
  textArea: {
    minHeight: verticalScale(110),
    borderWidth: 1,
    borderColor: colors.neutral600,
    borderRadius: radius._15,
    color: colors.white,
    fontSize: verticalScale(15),
    padding: spacingX._15,
  },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: spacingX._10 },
  divider: { flex: 1, height: 1, backgroundColor: colors.neutral700 },
  receiptActions: { flexDirection: "row", gap: spacingX._10 },
  secondaryButton: {
    flex: 1,
    minHeight: verticalScale(80),
    gap: spacingY._7,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral600,
    borderRadius: radius._15,
  },
  receiptImage: { width: "100%", height: verticalScale(180), borderRadius: radius._15, resizeMode: "contain", backgroundColor: colors.neutral900 },
  previewCard: { gap: spacingY._12, padding: spacingX._15, borderRadius: radius._17, backgroundColor: colors.neutral900, borderWidth: 1, borderColor: colors.neutral700 },
  previewHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  previewRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacingX._20, borderBottomWidth: 1, borderBottomColor: colors.neutral800, paddingBottom: spacingY._7 },
  warning: { gap: spacingY._7, padding: spacingX._12, borderRadius: radius._10, backgroundColor: "#422006" },
});
