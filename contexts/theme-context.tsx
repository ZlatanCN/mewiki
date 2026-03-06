import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { useThemeStore } from "@/stores/theme-store";
import {
  LIGHT_THEME,
  DARK_THEME,
  type ThemeColors,
  AUTH_THEME,
  HOME_THEME,
  CAT_CARD_THEME,
  TABS_THEME,
  STATUS_BADGE_THEME,
  LIKE_BUTTON_THEME,
  CAT_IMAGE_CAROUSEL_THEME,
  COMMENT_ITEM_THEME,
  REPLY_ITEM_THEME,
  COMMENT_INPUT_THEME,
  CAT_DETAIL_THEME,
  EDITABLE_TEXT_THEME,
  TAG_ITEM_THEME,
  ADD_TAG_MODAL_THEME,
  EXPANDABLE_TAG_LIST_THEME,
  SEARCH_BAR_THEME,
  EDITABLE_ATTRIBUTE_THEME,
  PROFILE_THEME,
  MENU_ITEM_THEME,
  CAT_IMAGE_UPLOAD_MODAL_THEME,
  ADD_CAT_THEME,
  IMAGE_PICKER_THEME,
  INDEX_THEME,
  SKELETON_THEME,
  CAT_DETAIL_SKELETON_THEME,
  UPLOAD_AVATAR_MODAL_THEME,
  THEME_PICKER_MODAL_THEME,
  LOGOUT_CONFIRM_MODAL_THEME,
  ANIMATED_SEGMENTED_CONTROL_THEME,
  AUDIT_LOG_ITEM_THEME,
  CAT_COMMENTS_SECTION_THEME,
  CAT_AUDIT_SECTION_THEME,
} from "@/constants/theme";

type ThemePreference = "system" | "light" | "dark";

type NestedTheme = {
  auth: typeof AUTH_THEME.light;
  home: typeof HOME_THEME.light;
  catCard: typeof CAT_CARD_THEME.light;
  tabs: typeof TABS_THEME.light;
  statusBadge: typeof STATUS_BADGE_THEME.light;
  likeButton: typeof LIKE_BUTTON_THEME.light;
  catImageCarousel: typeof CAT_IMAGE_CAROUSEL_THEME.light;
  commentItem: typeof COMMENT_ITEM_THEME.light;
  replyItem: typeof REPLY_ITEM_THEME.light;
  commentInput: typeof COMMENT_INPUT_THEME.light;
  catDetail: typeof CAT_DETAIL_THEME.light;
  editableText: typeof EDITABLE_TEXT_THEME.light;
  tagItem: typeof TAG_ITEM_THEME.light;
  addTagModal: typeof ADD_TAG_MODAL_THEME.light;
  expandableTagList: typeof EXPANDABLE_TAG_LIST_THEME.light;
  searchBar: typeof SEARCH_BAR_THEME.light;
  editableAttribute: typeof EDITABLE_ATTRIBUTE_THEME.light;
  profile: typeof PROFILE_THEME.light;
  menuItem: typeof MENU_ITEM_THEME.light;
  catImageUploadModal: typeof CAT_IMAGE_UPLOAD_MODAL_THEME.light;
  addCat: typeof ADD_CAT_THEME.light;
  imagePicker: typeof IMAGE_PICKER_THEME.light;
  index: typeof INDEX_THEME.light;
  skeleton: typeof SKELETON_THEME.light;
  catDetailSkeleton: typeof CAT_DETAIL_SKELETON_THEME.light;
  uploadAvatarModal: typeof UPLOAD_AVATAR_MODAL_THEME.light;
  themePickerModal: typeof THEME_PICKER_MODAL_THEME.light;
  logoutConfirmModal: typeof LOGOUT_CONFIRM_MODAL_THEME.light;
  animatedSegmentedControl: typeof ANIMATED_SEGMENTED_CONTROL_THEME.light;
  auditLogItem: typeof AUDIT_LOG_ITEM_THEME.light;
  catCommentsSection: typeof CAT_COMMENTS_SECTION_THEME.light;
  catAuditSection: typeof CAT_AUDIT_SECTION_THEME.light;
};

type ThemeContextValue = {
  colorScheme: "light" | "dark";
  preference: ThemePreference;
  theme: ThemeColors & NestedTheme;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const themePreference = useThemeStore((state) => state.theme);
  const systemColorScheme = useColorScheme();

  const value = useMemo(() => {
    const rawScheme = systemColorScheme ?? "light";
    const resolvedColorScheme: "light" | "dark" =
      rawScheme === "dark" ? "dark" : "light";
    const scheme: "light" | "dark" =
      themePreference === "system" ? resolvedColorScheme : themePreference;
    const colors = scheme === "dark" ? DARK_THEME : LIGHT_THEME;

    const themeValue = {
      ...colors,
      auth: AUTH_THEME[scheme],
      home: HOME_THEME[scheme],
      catCard: CAT_CARD_THEME[scheme],
      tabs: TABS_THEME[scheme],
      statusBadge: STATUS_BADGE_THEME[scheme],
      likeButton: LIKE_BUTTON_THEME[scheme],
      catImageCarousel: CAT_IMAGE_CAROUSEL_THEME[scheme],
      commentItem: COMMENT_ITEM_THEME[scheme],
      replyItem: REPLY_ITEM_THEME[scheme],
      commentInput: COMMENT_INPUT_THEME[scheme],
      catDetail: CAT_DETAIL_THEME[scheme],
      editableText: EDITABLE_TEXT_THEME[scheme],
      tagItem: TAG_ITEM_THEME[scheme],
      addTagModal: ADD_TAG_MODAL_THEME[scheme],
      expandableTagList: EXPANDABLE_TAG_LIST_THEME[scheme],
      searchBar: SEARCH_BAR_THEME[scheme],
      editableAttribute: EDITABLE_ATTRIBUTE_THEME[scheme],
      profile: PROFILE_THEME[scheme],
      menuItem: MENU_ITEM_THEME[scheme],
      catImageUploadModal: CAT_IMAGE_UPLOAD_MODAL_THEME[scheme],
      addCat: ADD_CAT_THEME[scheme],
      imagePicker: IMAGE_PICKER_THEME[scheme],
      index: INDEX_THEME[scheme],
      skeleton: SKELETON_THEME[scheme],
      catDetailSkeleton: CAT_DETAIL_SKELETON_THEME[scheme],
      uploadAvatarModal: UPLOAD_AVATAR_MODAL_THEME[scheme],
      themePickerModal: THEME_PICKER_MODAL_THEME[scheme],
      logoutConfirmModal: LOGOUT_CONFIRM_MODAL_THEME[scheme],
      animatedSegmentedControl: ANIMATED_SEGMENTED_CONTROL_THEME[scheme],
      auditLogItem: AUDIT_LOG_ITEM_THEME[scheme],
      catCommentsSection: CAT_COMMENTS_SECTION_THEME[scheme],
      catAuditSection: CAT_AUDIT_SECTION_THEME[scheme],
    } as ThemeContextValue["theme"];

    return {
      colorScheme: scheme,
      preference: themePreference,
      theme: themeValue,
    };
  }, [themePreference, systemColorScheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export { ThemeProvider, useTheme };
