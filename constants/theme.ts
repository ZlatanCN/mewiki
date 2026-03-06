const AUTH_THEME = {
  light: {
    container: "#FFF8F3",
    card: "#ffffff",
    input: "#ffffff",
    inputBorder: "#F2F4F7",
    focusedInputBorder: "#F7A8B8",
    inputBorderError: "#FF6B6B",
    title: "#1A2B48", // 使用深蓝黑
    subtitle: "#636E72",
    text: "#1A2B48",
    error: "#FF6B6B",
    button: "#F7A8B8", // 使用肉垫粉
    buttonDisabled: "#FADADD",
    switchText: "#F7A8B8",
    buttonText: "#FFFFFF",
    indicator: "#DDDDDD",
    itemBg: "rgba(26,43,72,0.02)",
    selectedItemBg: "#F2F4F7",
    searchBg: "#F2F4F7",
    cancelBtnBg: "#F2F4F7",
  },
  dark: {
    container: "#121C2E", // 基于深蓝黑加深的背景
    card: "#1A2B48",
    input: "#253552",
    inputBorder: "#2D3E5E",
    focusedInputBorder: "#F7A8B8",
    inputBorderError: "#FF6B6B",
    title: "#F2F4F7", // 云白色文字
    subtitle: "#A0A0A0",
    text: "#F2F4F7",
    error: "#FF6B6B",
    button: "#F7A8B8",
    buttonDisabled: "#8B3A3A",
    switchText: "#F7A8B8",
    buttonText: "#FFFFFF",
    indicator: "#555555",
    itemBg: "rgba(255,255,255,0.02)",
    selectedItemBg: "rgba(255,255,255,0.05)",
    searchBg: "#253552",
    cancelBtnBg: "#253552",
  },
} as const;

const HOME_THEME = {
  light: {
    background: "#FFF8F3",
    text: "#1A2B48",
    placeholder: "#A0A0A0",
    error: "#FF4757",
    shadow: "rgba(26, 43, 72, 0.1)", // 使用深蓝黑阴影
    fabBackground: "#ffffff",
    card: "#ffffff",
    confirmButton: "#F7A8B8",
    border: "#F1E1D5",
    icon: "#1A2B48",
  },
  dark: {
    background: "#121C2E",
    text: "#F2F4F7",
    placeholder: "#666666",
    error: "#FF6B6B",
    shadow: "rgba(0, 0, 0, 0.4)",
    fabBackground: "#1A2B48",
    card: "#1A2B48",
    confirmButton: "#F7A8B8",
    border: "#2D3E5E",
    icon: "#F2F4F7",
  },
} as const;

const CAT_CARD_THEME = {
  light: {
    card: "#ffffff",
    name: "#1A2B48",
    location: "#636E72",
  },
  dark: {
    card: "#1A2B48",
    name: "#F2F4F7",
    location: "#A0A0A0",
  },
} as const;

const TABS_THEME = {
  light: {
    active: "#F7A8B8",
    inactive: "#999999",
    background: "#FFF8F3",
    border: "#F1E1D5",
  },
  dark: {
    active: "#F7A8B8",
    inactive: "#666666",
    background: "#121C2E",
    border: "#2D3E5E",
  },
} as const;

const STATUS_BADGE_THEME = {
  light: {
    campus: { background: "#A8D5BA", text: "#1A2B48" }, // 使用 Logo 树木绿
    reserved: { background: "#F7A8B8", text: "#fff" }, // 使用肉垫粉
    graduated: { background: "#F2F4F7", text: "#1A2B48" },
    deceased: { background: "#6B7280", text: "#fff" },
  },
  dark: {
    campus: { background: "#A8D5BA", text: "#1A2B48" },
    reserved: { background: "#F7A8B8", text: "#fff" },
    graduated: { background: "#2D3E5E", text: "#F2F4F7" },
    deceased: { background: "#9CA3AF", text: "#fff" },
  },
} as const;

const LIKE_BUTTON_THEME = {
  light: { inactive: "#1A2B48", heart: "#F7A8B8" },
  dark: { inactive: "#F2F4F7", heart: "#F7A8B8" },
} as const;

const CAT_IMAGE_CAROUSEL_THEME = {
  light: {
    indicator: "rgba(255, 255, 255, 0.5)",
    indicatorActive: "#F7A8B8",
    indexTextBackground: "rgba(26, 43, 72, 0.4)",
    indexTextColor: "#fff",
  },
  dark: {
    indicator: "rgba(255, 255, 255, 0.3)",
    indicatorActive: "#F7A8B8",
    indexTextBackground: "rgba(0, 0, 0, 0.5)",
    indexTextColor: "#fff",
  },
} as const;

const COMMENT_ITEM_THEME = {
  light: {
    repliesBackground: "#F0EBE5",
    replyUserName: "#1A2B48",
    time: "#999999",
    actionText: "#636E72",
    likeInactive: "#999999",
    likeActive: "#F7A8B8",
    content: "#1A2B48",
    iconHighlight: "#F7A8B8",
  },
  dark: {
    repliesBackground: "#253552",
    replyUserName: "#F2F4F7",
    time: "#A0A0A0",
    actionText: "#A0A0A0",
    likeInactive: "#A0A0A0",
    likeActive: "#F7A8B8",
    content: "#F2F4F7",
    iconHighlight: "#F7A8B8",
  },
} as const;

const REPLY_ITEM_THEME = {
  light: {
    content: "#1A2B48",
    time: "#999999",
    actionText: "#636E72",
    likeActive: "#F7A8B8",
    likeInactive: "#999999",
    atMention: "#F7A8B8",
    iconHighlight: "#F7A8B8",
  },
  dark: {
    content: "#F2F4F7",
    time: "#A0A0A0",
    actionText: "#A0A0A0",
    likeActive: "#F7A8B8",
    likeInactive: "#A0A0A0",
    atMention: "#F7A8B8",
    iconHighlight: "#F7A8B8",
  },
} as const;

const COMMENT_INPUT_THEME = {
  light: {
    container: "#ffffff",
    text: "#1A2B48",
    subtitle: "#636E72",
    inputBackground: "#F2F4F7",
    inputBorder: "#F1E1D5",
    sendButton: "#F7A8B8",
    sendButtonDisabled: "#F0D0D8", // 禁用状态的浅粉色
    sendIcon: "#ffffff", // 发送图标颜色
    loadingIndicator: "#ffffff", // 加载指示器颜色
  },
  dark: {
    container: "#1A2B48",
    text: "#F2F4F7",
    subtitle: "#A0A0A0",
    inputBackground: "#253552",
    inputBorder: "#2D3E5E",
    sendButton: "#F7A8B8",
    sendButtonDisabled: "#5A3D4A", // 禁用状态的暗粉色
    sendIcon: "#ffffff", // 发送图标颜色
    loadingIndicator: "#ffffff", // 加载指示器颜色
  },
} as const;

const CAT_DETAIL_THEME = {
  light: {
    background: "#FFF8F3",
    card: "#ffffff",
    text: "#1A2B48",
    subtitle: "#636E72",
    locationIcon: "#1A2B48",
    loading: "#F7A8B8",
    heart: "#F7A8B8",
    inputBackground: "#F2F4F7",
    inputBorder: "#F1E1D5",
    sendButton: "#F7A8B8",
    addTag: "#1A2B48",
    photoBorder: "#F1E1D5",
  },
  dark: {
    background: "#121C2E",
    card: "#1A2B48",
    text: "#F2F4F7",
    subtitle: "#A0A0A0",
    locationIcon: "#F2F4F7",
    loading: "#F7A8B8",
    heart: "#F7A8B8",
    inputBackground: "#253552",
    inputBorder: "#2D3E5E",
    sendButton: "#F7A8B8",
    addTag: "#F2F4F7",
    photoBorder: "#2D3E5E",
  },
} as const;

const EDITABLE_TEXT_THEME = {
  light: {
    text: "#1A2B48",
    subtitle: "#636E72",
    locationIcon: "#1A2B48",
    inputBorder: "#F7A8B8",
    multilineBg: "rgba(247, 168, 184, 0.05)",
  },
  dark: {
    text: "#F2F4F7",
    subtitle: "#A0A0A0",
    locationIcon: "#F2F4F7",
    inputBorder: "#F7A8B8",
    multilineBg: "rgba(255, 255, 255, 0.05)",
  },
} as const;

const TAG_ITEM_THEME = {
  light: {
    opacity: "25",
    deleteIcon: "#F7A8B8",
    deleteIconBackground: "#ffffff",
    deleteIconShadow: "rgba(26, 43, 72, 0.2)",
  },
  dark: {
    opacity: "80",
    deleteIcon: "#F7A8B8",
    deleteIconBackground: "#1A2B48",
    deleteIconShadow: "rgba(0, 0, 0, 0.5)",
  },
} as const;

const ADD_TAG_MODAL_THEME = {
  light: {
    overlay: "rgba(26, 43, 72, 0.4)",
    background: "#ffffff",
    title: "#1A2B48",
    inputBackground: "#F2F4F7",
    inputText: "#1A2B48",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F4F7",
    cancelText: "#636E72",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#FADADD",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#1A2B48",
    title: "#F2F4F7",
    inputBackground: "#253552",
    inputText: "#F2F4F7",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D3E5E",
    cancelText: "#A0A0A0",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#8B3A3A",
  },
} as const;

const EXPANDABLE_TAG_LIST_THEME = {
  light: { subtitle: "#636E72" },
  dark: { subtitle: "#A0A0A0" },
} as const;

const SEARCH_BAR_THEME = {
  light: {
    background: "#FFF8F3",
    icon: "#1A2B48",
    placeholder: "#B2BEC3",
    text: "#1A2B48",
    border: "#F1E1D5",
    clearIcon: "#B2BEC3",
    indicator: "#F7A8B8",
  },
  dark: {
    background: "#121C2E",
    icon: "#F2F4F7",
    placeholder: "#636E72",
    text: "#F2F4F7",
    border: "#2D3E5E",
    clearIcon: "#A0A0A0",
    indicator: "#F7A8B8",
  },
} as const;

const EDITABLE_ATTRIBUTE_THEME = {
  light: {
    maleBg: "#E0F2FE",
    maleText: "#0284C7",
    femaleBg: "#FCE7F3",
    femaleText: "#DB2777",
    neuteredBg: "#DCFCE7",
    neuteredText: "#166534",
    unneuteredBg: "#FFEDD5",
    unneuteredText: "#9A3412",
    neutralBg: "#F2F4F7",
    neutralText: "#636E72",
    campusBg: "#A8D5BA", // Logo Green
    campusText: "#1A2B48",
    reservedBg: "#FADADD", // Logo Pink Light
    reservedText: "#F7A8B8",
    graduatedBg: "#FEF3C7",
    graduatedText: "#D97706",
    deceasedBg: "#F3F4F6",
    deceasedText: "#4B5563",
    dragonLiBg: "#E7E5E4",
    dragonLiText: "#44403C",
    gingerTabbyBg: "#FFEDD5",
    gingerTabbyText: "#9A3412",
    tuxedoCatBg: "#F2F4F7",
    tuxedoCatText: "#1A2B48",
    calicoCatBg: "#FEF3C7",
    calicoCatText: "#92400E",
    tortoiseshellCatBg: "#F5F5F4",
    tortoiseshellCatText: "#292524",
    pureWhiteBg: "#F8FAFC",
    pureWhiteText: "#64748B",
    pureBlackBg: "#1A2B48",
    pureBlackText: "#F2F4F7",
    shandongLionBg: "#FFF7ED",
    shandongLionText: "#C2410C",
    auspiciousBlackBg: "#450A0A",
    auspiciousBlackText: "#FECACA",
    jianzhouQuadEarBg: "#ECFDF5",
    jianzhouQuadEarText: "#065F46",
    yellowTabbyBg: "#FEF9C3",
    yellowTabbyText: "#854D0E",
    mixedBreedBg: "#F2F4F7",
    mixedBreedText: "#374151",
    background: "#FFF8F3",
    card: "#ffffff",
    text: "#1A2B48",
    subtitle: "#636E72",
    confirmButton: "#F7A8B8",
    overlay: "rgba(26, 43, 72, 0.4)",
    indicator: "#DDDDDD",
    itemBg: "rgba(26,43,72,0.02)",
    selectedItemBg: "#F2F4F7",
    searchBg: "#F2F4F7",
    cancelBtnBg: "#F2F4F7",
  },
  dark: {
    maleBg: "#0C4A6E",
    maleText: "#7DD3FC",
    femaleBg: "#701A75",
    femaleText: "#F9A8D4",
    neuteredBg: "#064E3B",
    neuteredText: "#6EE7B7",
    unneuteredBg: "#7C2D12",
    unneuteredText: "#FDBA74",
    neutralBg: "#253552",
    neutralText: "#A0A0A0",
    campusBg: "#064E3B",
    campusText: "#34D399",
    reservedBg: "#4C1D95",
    reservedText: "#A78BFA",
    graduatedBg: "#78350F",
    graduatedText: "#FBBF24",
    deceasedBg: "#374151",
    deceasedText: "#9CA3AF",
    dragonLiBg: "#44403C",
    dragonLiText: "#D6D3D1",
    gingerTabbyBg: "#7C2D12",
    gingerTabbyText: "#FDBA74",
    tuxedoCatBg: "#1A2B48",
    tuxedoCatText: "#CBD5E1",
    calicoCatBg: "#78350F",
    calicoCatText: "#FCD34D",
    tortoiseshellCatBg: "#292524",
    tortoiseshellCatText: "#D6D3D1",
    pureWhiteBg: "#475569",
    pureWhiteText: "#F8FAFC",
    pureBlackBg: "#0B1526",
    pureBlackText: "#E2E8F0",
    shandongLionBg: "#9A3412",
    shandongLionText: "#FFEDD5",
    auspiciousBlackBg: "#7F1D1D",
    auspiciousBlackText: "#F87171",
    jianzhouQuadEarBg: "#064E3B",
    jianzhouQuadEarText: "#6EE7B7",
    yellowTabbyBg: "#713F12",
    yellowTabbyText: "#FEF08A",
    mixedBreedBg: "#374151",
    mixedBreedText: "#D1D5DB",
    background: "#121C2E",
    card: "#1A2B48",
    text: "#F2F4F7",
    subtitle: "#A0A0A0",
    confirmButton: "#F7A8B8",
    overlay: "rgba(0, 0, 0, 0.6)",
    indicator: "#555555",
    itemBg: "rgba(255,255,255,0.02)",
    selectedItemBg: "rgba(255,255,255,0.05)",
    searchBg: "#253552",
    cancelBtnBg: "#253552",
  },
} as const;

const PROFILE_THEME = {
  light: {
    container: "#FFF8F3",
    card: "#FFFFFF",
    headerBg: "#FFFFFF",
    avatarBg: "#F2F4F7",
    title: "#1A2B48",
    subtitle: "#636E72",
    iconDefault: "#636E72",
    iconHighlight: "#F7A8B8",
    logout: "#F7A8B8",
    border: "#F1E1D5",
    shadow: "#1A2B48",
    cameraIcon: "#FFFFFF",
    versionText: "#636E72",
  },
  dark: {
    container: "#121C2E",
    card: "#1A2B48",
    headerBg: "#1A2B48",
    avatarBg: "#121C2E",
    title: "#F2F4F7",
    subtitle: "#A0A0A0",
    iconDefault: "#A0A0A0",
    iconHighlight: "#F7A8B8",
    logout: "#F7A8B8",
    border: "#253552",
    shadow: "#000000",
    cameraIcon: "#FFFFFF",
    versionText: "#A0A0A0",
  },
} as const;

const MENU_ITEM_THEME = {
  light: {
    card: "#FFFFFF",
    border: "#F1E1D5",
    logout: "#F7A8B8",
    iconDefault: "#1A2B48",
    title: "#1A2B48",
    subtitle: "#636E72",
  },
  dark: {
    card: "#1A2B48",
    border: "#253552",
    logout: "#F7A8B8",
    iconDefault: "#F2F4F7",
    title: "#F2F4F7",
    subtitle: "#A0A0A0",
  },
} as const;

const CAT_IMAGE_UPLOAD_MODAL_THEME = {
  light: {
    overlay: "rgba(26, 43, 72, 0.4)",
    background: "#ffffff",
    title: "#1A2B48",
    inputBackground: "#F2F4F7",
    inputText: "#1A2B48",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F4F7",
    cancelText: "#636E72",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#FADADD",
    badgeBackground: "rgba(26, 43, 72, 0.5)",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#1A2B48",
    title: "#F2F4F7",
    inputBackground: "#253552",
    inputText: "#F2F4F7",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D3E5E",
    cancelText: "#A0A0A0",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
  },
} as const;

const ADD_CAT_THEME = {
  light: {
    overlay: "rgba(26, 43, 72, 0.4)",
    background: "#ffffff",
    title: "#1A2B48",
    inputBackground: "#F2F4F7",
    inputText: "#1A2B48",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F4F7",
    cancelText: "#636E72",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#FADADD",
    badgeBackground: "rgba(26, 43, 72, 0.5)",
    switchThumbActive: "#ffffff",
    switchThumbInactive: "#f4f3f4",
    switchTrackInactive: "#D1D1D6",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#1A2B48",
    title: "#F2F4F7",
    inputBackground: "#253552",
    inputText: "#F2F4F7",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D3E5E",
    cancelText: "#A0A0A0",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
    switchThumbActive: "#ffffff",
    switchThumbInactive: "#CED4DA",
    switchTrackInactive: "#2D3E5E",
  },
} as const;

const IMAGE_PICKER_THEME = {
  light: {
    background: "#ffffff",
    inputBackground: "#F2F4F7",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    badgeBackground: "rgba(26, 43, 72, 0.5)",
    title: "#1A2B48",
  },
  dark: {
    background: "#1A2B48",
    inputBackground: "#253552",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
    title: "#F2F4F7",
  },
} as const;

const INDEX_THEME = {
  light: {
    loading: "#F7A8B8",
    background: "#FFF8F3",
  },
  dark: {
    loading: "#F7A8B8",
    background: "#121C2E",
  },
} as const;

const SKELETON_THEME = {
  light: {
    background: "#EBDACF",
  },
  dark: {
    background: "#253552",
  },
} as const;

const CAT_DETAIL_SKELETON_THEME = {
  light: {
    background: "#FFF8F3",
    card: "#ffffff",
  },
  dark: {
    background: "#121C2E",
    card: "#1A2B48",
  },
} as const;

const UPLOAD_AVATAR_MODAL_THEME = {
  light: {
    overlay: "rgba(26, 43, 72, 0.4)",
    background: "#ffffff",
    title: "#1A2B48",
    inputBackground: "#F2F4F7",
    inputText: "#1A2B48",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F4F7",
    cancelText: "#636E72",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#FADADD",
    badgeBackground: "rgba(26, 43, 72, 0.5)",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#1A2B48",
    title: "#F2F4F7",
    inputBackground: "#253552",
    inputText: "#F2F4F7",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D3E5E",
    cancelText: "#A0A0A0",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
  },
} as const;

const THEME_PICKER_MODAL_THEME = {
  light: {
    overlay: "rgba(26, 43, 72, 0.4)",
    background: "#ffffff",
    title: "#1A2B48",
    inputBackground: "#F2F4F7",
    inputText: "#1A2B48",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F4F7",
    cancelText: "#636E72",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#FADADD",
    badgeBackground: "rgba(26, 43, 72, 0.5)",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#1A2B48",
    title: "#F2F4F7",
    inputBackground: "#253552",
    inputText: "#F2F4F7",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D3E5E",
    cancelText: "#A0A0A0",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
  },
} as const;

const LOGOUT_CONFIRM_MODAL_THEME = {
  light: {
    overlay: "rgba(26, 43, 72, 0.4)",
    background: "#ffffff",
    title: "#1A2B48",
    inputBackground: "#F2F4F7",
    inputText: "#1A2B48",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F4F7",
    cancelText: "#636E72",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#FADADD",
    badgeBackground: "rgba(26, 43, 72, 0.5)",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#1A2B48",
    title: "#F2F4F7",
    inputBackground: "#253552",
    inputText: "#F2F4F7",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D3E5E",
    cancelText: "#A0A0A0",
    confirmButton: "#F7A8B8",
    confirmText: "#ffffff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
  },
} as const;

const ANIMATED_SEGMENTED_CONTROL_THEME = {
  light: {
    background: "#F0EBE5",
    border: "#F1E1D5",
    thumbBackground: "#ffffff",
    text: "#636E72",
    textActive: "#1A2B48",
    shadow: "rgba(26, 43, 72, 0.15)",
  },
  dark: {
    background: "#253552",
    border: "#2D3E5E",
    thumbBackground: "#1A2B48",
    text: "#A0A0A0",
    textActive: "#F2F4F7",
    shadow: "rgba(0, 0, 0, 0.3)",
  },
} as const;

const AUDIT_LOG_ITEM_THEME = {
  light: {
    card: "#ffffff",
    border: "#F1E1D5",
    title: "#1A2B48",
    subtitle: "#636E72",
    time: "#999999",
    line: "#F1E1D5",
    dot: "#F7A8B8",
    icon: "#F7A8B8",
    iconBg: "rgba(247, 168, 184, 0.1)",
    dotCreate: "#22C55E",
    dotUpdate: "#3B82F6",
    dotDelete: "#EF4444",
  },
  dark: {
    card: "#1A2B48",
    border: "#2D3E5E",
    title: "#F2F4F7",
    subtitle: "#A0A0A0",
    time: "#A0A0A0",
    line: "#2D3E5E",
    dot: "#F7A8B8",
    icon: "#F7A8B8",
    iconBg: "rgba(247, 168, 184, 0.15)",
    dotCreate: "#22C55E",
    dotUpdate: "#3B82F6",
    dotDelete: "#EF4444",
  },
} as const;

const CAT_COMMENTS_SECTION_THEME = {
  light: {
    title: "#1A2B48",
    subtitle: "#636E72",
    emptyText: "#999999",
    divider: "#F1E1D5",
  },
  dark: {
    title: "#F2F4F7",
    subtitle: "#A0A0A0",
    emptyText: "#A0A0A0",
    divider: "#2D3E5E",
  },
} as const;

const CAT_AUDIT_SECTION_THEME = {
  light: {
    title: "#1A2B48",
    subtitle: "#636E72",
    emptyText: "#999999",
    divider: "#F1E1D5",
    loading: "#F7A8B8",
  },
  dark: {
    title: "#F2F4F7",
    subtitle: "#A0A0A0",
    emptyText: "#A0A0A0",
    divider: "#2D3E5E",
    loading: "#F7A8B8",
  },
} as const;

type ThemeColors = {
  container?: string;
  card?: string;
  background?: string;
  input?: string;
  inputBorder?: string;
  focusedInputBorder?: string;
  inputBorderError?: string;
  title?: string;
  subtitle?: string;
  text?: string;
  error?: string;
  button?: string;
  buttonDisabled?: string;
  switchText?: string;
  buttonText?: string;
  indicator?: string;
  itemBg?: string;
  selectedItemBg?: string;
  searchBg?: string;
  cancelBtnBg?: string;
  placeholder?: string;
  shadow?: string;
  fabBackground?: string;
  confirmButton?: string;
  border?: string;
  icon?: string;
  name?: string;
  location?: string;
  active?: string;
  inactive?: string;
  campus?: { background: string; text: string };
  reserved?: { background: string; text: string };
  graduated?: { background: string; text: string };
  deceased?: { background: string; text: string };
  heart?: string;
  indicatorActive?: string;
  indexTextBackground?: string;
  indexTextColor?: string;
  repliesBackground?: string;
  replyUserName?: string;
  time?: string;
  actionText?: string;
  likeInactive?: string;
  likeActive?: string;
  content?: string;
  iconHighlight?: string;
  atMention?: string;
  inputBackground?: string;
  sendButton?: string;
  sendButtonDisabled?: string;
  sendIcon?: string;
  loadingIndicator?: string;
  locationIcon?: string;
  loading?: string;
  addTag?: string;
  photoBorder?: string;
  multilineBg?: string;
  opacity?: string;
  deleteIcon?: string;
  deleteIconBackground?: string;
  deleteIconShadow?: string;
  overlay?: string;
  inputText?: string;
  inputPlaceholder?: string;
  errorText?: string;
  cancelButton?: string;
  cancelText?: string;
  confirmText?: string;
  clearIcon?: string;
  maleBg?: string;
  maleText?: string;
  femaleBg?: string;
  femaleText?: string;
  neuteredBg?: string;
  neuteredText?: string;
  unneuteredBg?: string;
  unneuteredText?: string;
  neutralBg?: string;
  neutralText?: string;
  campusBg?: string;
  campusText?: string;
  reservedBg?: string;
  reservedText?: string;
  graduatedBg?: string;
  graduatedText?: string;
  dragonLiBg?: string;
  dragonLiText?: string;
  gingerTabbyBg?: string;
  gingerTabbyText?: string;
  tuxedoCatBg?: string;
  tuxedoCatText?: string;
  calicoCatBg?: string;
  calicoCatText?: string;
  tortoiseshellCatBg?: string;
  tortoiseshellCatText?: string;
  pureWhiteBg?: string;
  pureWhiteText?: string;
  pureBlackBg?: string;
  pureBlackText?: string;
  shandongLionBg?: string;
  shandongLionText?: string;
  auspiciousBlackBg?: string;
  auspiciousBlackText?: string;
  jianzhouQuadEarBg?: string;
  jianzhouQuadEarText?: string;
  yellowTabbyBg?: string;
  yellowTabbyText?: string;
  mixedBreedBg?: string;
  mixedBreedText?: string;
  headerBg?: string;
  avatarBg?: string;
  iconDefault?: string;
  logout?: string;
  cameraIcon?: string;
  versionText?: string;
  badgeBackground?: string;
  switchThumbActive?: string;
  switchThumbInactive?: string;
  switchTrackInactive?: string;
  thumbBackground?: string;
  textActive?: string;
  line?: string;
  dot?: string;
  iconBg?: string;
  dotCreate?: string;
  dotUpdate?: string;
  dotDelete?: string;
  emptyText?: string;
  divider?: string;
};

type Theme = {
  light: ThemeColors;
  dark: ThemeColors;
};

const LIGHT_THEME: ThemeColors = {
  ...AUTH_THEME.light,
  ...HOME_THEME.light,
  ...CAT_CARD_THEME.light,
  ...TABS_THEME.light,
  ...STATUS_BADGE_THEME.light,
  ...LIKE_BUTTON_THEME.light,
  ...CAT_IMAGE_CAROUSEL_THEME.light,
  ...COMMENT_ITEM_THEME.light,
  ...REPLY_ITEM_THEME.light,
  ...COMMENT_INPUT_THEME.light,
  ...CAT_DETAIL_THEME.light,
  ...EDITABLE_TEXT_THEME.light,
  ...TAG_ITEM_THEME.light,
  ...ADD_TAG_MODAL_THEME.light,
  ...EXPANDABLE_TAG_LIST_THEME.light,
  ...SEARCH_BAR_THEME.light,
  ...EDITABLE_ATTRIBUTE_THEME.light,
  ...PROFILE_THEME.light,
  ...MENU_ITEM_THEME.light,
  ...CAT_IMAGE_UPLOAD_MODAL_THEME.light,
  ...ADD_CAT_THEME.light,
  ...IMAGE_PICKER_THEME.light,
  ...INDEX_THEME.light,
  ...SKELETON_THEME.light,
  ...CAT_DETAIL_SKELETON_THEME.light,
  ...UPLOAD_AVATAR_MODAL_THEME.light,
  ...THEME_PICKER_MODAL_THEME.light,
  ...LOGOUT_CONFIRM_MODAL_THEME.light,
  ...ANIMATED_SEGMENTED_CONTROL_THEME.light,
  ...AUDIT_LOG_ITEM_THEME.light,
  ...CAT_COMMENTS_SECTION_THEME.light,
  ...CAT_AUDIT_SECTION_THEME.light,
};

const DARK_THEME: ThemeColors = {
  ...AUTH_THEME.dark,
  ...HOME_THEME.dark,
  ...CAT_CARD_THEME.dark,
  ...TABS_THEME.dark,
  ...STATUS_BADGE_THEME.dark,
  ...LIKE_BUTTON_THEME.dark,
  ...CAT_IMAGE_CAROUSEL_THEME.dark,
  ...COMMENT_ITEM_THEME.dark,
  ...REPLY_ITEM_THEME.dark,
  ...COMMENT_INPUT_THEME.dark,
  ...CAT_DETAIL_THEME.dark,
  ...EDITABLE_TEXT_THEME.dark,
  ...TAG_ITEM_THEME.dark,
  ...ADD_TAG_MODAL_THEME.dark,
  ...EXPANDABLE_TAG_LIST_THEME.dark,
  ...SEARCH_BAR_THEME.dark,
  ...EDITABLE_ATTRIBUTE_THEME.dark,
  ...PROFILE_THEME.dark,
  ...MENU_ITEM_THEME.dark,
  ...CAT_IMAGE_UPLOAD_MODAL_THEME.dark,
  ...ADD_CAT_THEME.dark,
  ...IMAGE_PICKER_THEME.dark,
  ...INDEX_THEME.dark,
  ...SKELETON_THEME.dark,
  ...CAT_DETAIL_SKELETON_THEME.dark,
  ...UPLOAD_AVATAR_MODAL_THEME.dark,
  ...THEME_PICKER_MODAL_THEME.dark,
  ...LOGOUT_CONFIRM_MODAL_THEME.dark,
  ...ANIMATED_SEGMENTED_CONTROL_THEME.dark,
  ...AUDIT_LOG_ITEM_THEME.dark,
  ...CAT_COMMENTS_SECTION_THEME.dark,
  ...CAT_AUDIT_SECTION_THEME.dark,
};

export {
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
  SEARCH_BAR_THEME,
  TAG_ITEM_THEME,
  ADD_TAG_MODAL_THEME,
  EXPANDABLE_TAG_LIST_THEME,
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
  ThemeColors,
  Theme,
  LIGHT_THEME,
  DARK_THEME,
};
