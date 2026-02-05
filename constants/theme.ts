const LOGIN_THEME = {
  light: {
    container: "#FFF8F3", // 温暖的奶油底色
    card: "#fff",
    input: "#fff",
    inputBorder: "#D1D9E0", // 稍微加深，增加精致感
    inputBorderError: "#FF6B6B",
    title: "#2D3436",
    subtitle: "#636E72",
    text: "#2D3436",
    error: "#FF6B6B",
    button: "#FF6B6B", // 主色：珊瑚红
    buttonDisabled: "#FFB6B6",
    // 优化后的 switchText：使用更稳重的深灰，或者直接用主色 FF6B6B
    switchText: "#FF6B6B",
    buttonText: "#FFFFFF",
  },
  dark: {
    container: "#1A1A2E",
    card: "#16213E",
    input: "#1F2937", // 稍微浅一点的深色，增加层级
    inputBorder: "#374151",
    inputBorderError: "#FF6B6B",
    title: "#E8E8E8",
    subtitle: "#A0A0A0",
    text: "#E8E8E8",
    error: "#FF6B6B",
    button: "#E94560", // 深色模式主色：更具冲击力的玫红
    buttonDisabled: "#8B3A3A",
    switchText: "#E94560",
    buttonText: "#FFFFFF",
  },
} as const;

const REGISTER_THEME = {
  light: {
    container: "#FFF8F3",
    card: "#fff",
    input: "#fff",
    inputBorder: "#D1D9E0",
    inputBorderError: "#FF6B6B",
    title: "#2D3436",
    subtitle: "#636E72",
    text: "#2D3436",
    error: "#FF6B6B",
    button: "#FF6B6B",
    buttonDisabled: "#FFB6B6",
    switchText: "#FF6B6B",
    buttonText: "#FFFFFF",
  },
  dark: {
    container: "#1A1A2E",
    card: "#16213E",
    input: "#1F2937",
    inputBorder: "#374151",
    inputBorderError: "#FF6B6B",
    title: "#E8E8E8",
    subtitle: "#A0A0A0",
    text: "#E8E8E8",
    error: "#FF6B6B",
    button: "#E94560",
    buttonDisabled: "#8B3A3A",
    switchText: "#E94560",
    buttonText: "#FFFFFF",
  },
} as const;

const HOME_THEME = {
  light: {
    background: "#FFF8F3",
    text: "#4A4A4A",
    placeholder: "#A0A0A0",
    // --- 新增 ---
    error: "#FF4757",
    shadow: "rgba(0, 0, 0, 0.15)",
    fabBackground: "#ffffff", // 让 FAB 内部背景也受控
    card: "#ffffff",
    confirmButton: "#FF6B6B",
    border: "#F1E1D5",
    icon: "#636E72",
  },
  dark: {
    background: "#1A1A2E",
    text: "#E0E0E0",
    placeholder: "#666666",
    // --- 新增 ---
    error: "#FF6B6B",
    shadow: "rgba(0, 0, 0, 0.4)",
    fabBackground: "#16213E",
    card: "#16213E",
    confirmButton: "#E94560",
    border: "#252545",
    icon: "#A0A0A0",
  },
} as const;

const CAT_CARD_THEME = {
  light: {
    card: "#fff",
    name: "#2D3436",
    location: "#636E72",
  },
  dark: {
    card: "#1E1E2E",
    name: "#E8E8E8",
    location: "#A0A0A0",
  },
} as const;

const TABS_THEME = {
  light: {
    active: "#FF6B6B",
    inactive: "#999999",
    background: "#FFF8F3",
    border: "#E1E8ED",
  },
  dark: {
    active: "#FF6B6B",
    inactive: "#666666",
    background: "#1A1A2E",
    border: "#2D2D44",
  },
} as const;

const STATUS_BADGE_THEME = {
  light: {
    campus: { background: "#10B981", text: "#fff" },
    reserved: { background: "#8B5CF6", text: "#fff" },
    graduated: { background: "#F59E0B", text: "#fff" },
    deceased: { background: "#6B7280", text: "#fff" },
  },
  dark: {
    campus: { background: "#10B981", text: "#fff" },
    reserved: { background: "#A78BFA", text: "#fff" },
    graduated: { background: "#FBBF24", text: "#000" },
    deceased: { background: "#9CA3AF", text: "#fff" },
  },
} as const;

const LIKE_BUTTON_THEME = {
  light: { inactive: "#636E72", heart: "#FF4757" },
  dark: { inactive: "#E5E7EB", heart: "#FF6B6B" },
} as const;

const CAT_IMAGE_CAROUSEL_THEME = {
  light: {
    indicator: "rgba(255, 255, 255, 0.5)",
    indicatorActive: "#fff",
    indexTextBackground: "rgba(0, 0, 0, 0.3)",
    indexTextColor: "#fff",
  },
  dark: {
    indicator: "rgba(255, 255, 255, 0.3)",
    indicatorActive: "#fff",
    indexTextBackground: "rgba(0, 0, 0, 0.5)",
    indexTextColor: "#fff",
  },
} as const;

const COMMENT_ITEM_THEME = {
  light: {
    repliesBackground: "#F5F5F5",
    replyUserName: "#666666",
    time: "#999999",
    actionText: "#666666",
    likeInactive: "#999999",
    likeActive: "#FF6B6B",
    content: "#2D3436",
    iconHighlight: "#FF6B6B",
  },
  dark: {
    repliesBackground: "#2D2D44",
    replyUserName: "#A0A0A0",
    time: "#A0A0A0",
    actionText: "#A0A0A0",
    likeInactive: "#A0A0A0",
    likeActive: "#FF6B6B",
    content: "#E8E8E8",
    iconHighlight: "#E94560",
  },
} as const;

const REPLY_ITEM_THEME = {
  light: {
    content: "#2D3436",
    time: "#999999",
    actionText: "#666666",
    likeActive: "#FF6B6B",
    likeInactive: "#999999",
    atMention: "#666666",
    iconHighlight: "#FF6B6B",
  },
  dark: {
    content: "#E8E8E8",
    time: "#A0A0A0",
    actionText: "#A0A0A0",
    likeActive: "#FF6B6B",
    likeInactive: "#A0A0A0",
    atMention: "#A0A0A0",
    iconHighlight: "#E94560",
  },
} as const;

const COMMENT_INPUT_THEME = {
  light: {
    container: "#fff",
    text: "#2D3436",
    subtitle: "#636E72",
    inputBackground: "#F5F5F5",
    inputBorder: "#E1E8ED",
    sendButton: "#FF6B6B",
  },
  dark: {
    container: "#16213E",
    text: "#E8E8E8",
    subtitle: "#A0A0A0",
    inputBackground: "#2D2D44",
    inputBorder: "#2D2D44",
    sendButton: "#FF6B6B",
  },
} as const;

const CAT_DETAIL_THEME = {
  light: {
    background: "#FFF8F3",
    card: "#fff",
    text: "#2D3436",
    subtitle: "#636E72",
    locationIcon: "#8E8E93",
    loading: "#FF6B6B",
    heart: "#FF4757",
    inputBackground: "#F5F5F5",
    inputBorder: "#E1E8ED",
    sendButton: "#FF6B6B",
    addTag: "#2D3436",
    photoBorder: "#E5E5E5", // 添加照片按钮的边框
  },
  dark: {
    background: "#1A1A2E",
    card: "#16213E",
    text: "#E8E8E8",
    subtitle: "#A0A0A0",
    locationIcon: "#8E8E93",
    loading: "#E94560",
    heart: "#FF6B6B",
    inputBackground: "#2D2D44",
    inputBorder: "#2D2D44",
    sendButton: "#FF6B6B",
    addTag: "#E8E8E8",
    photoBorder: "#2D2D44",
  },
} as const;

const EDITABLE_TEXT_THEME = {
  light: {
    text: "#2D3436",
    subtitle: "#636E72",
    locationIcon: "#8E8E93",
    inputBorder: "#8E8E93",
    multilineBg: "rgba(0, 0, 0, 0.03)", // 稍微加深一点增强卡片感
  },
  dark: {
    text: "#E8E8E8",
    subtitle: "#A0A0A0",
    locationIcon: "#8E8E93",
    inputBorder: "#8E8E93",
    multilineBg: "rgba(255, 255, 255, 0.05)", // 深色模式使用浅白色透明
  },
} as const;

const TAG_ITEM_THEME = {
  light: {
    opacity: "30",
    deleteIcon: "#FF6B6B",
    deleteIconBackground: "#fff",
    deleteIconShadow: "rgba(0, 0, 0, 0.2)",
  },
  dark: {
    opacity: "80",
    deleteIcon: "#FF6B6B",
    deleteIconBackground: "#1A1A2E",
    deleteIconShadow: "rgba(0, 0, 0, 0.5)",
  },
} as const;

const ADD_TAG_MODAL_THEME = {
  light: {
    overlay: "rgba(0, 0, 0, 0.4)",
    background: "#fff",
    title: "#2D3436",
    inputBackground: "#F2F2F7",
    inputText: "#2D3436",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F2F7",
    cancelText: "#636E72",
    confirmButton: "#FF6B6B", // 统一使用你主题中的主红色
    confirmText: "#fff",
    buttonDisabled: "#FFB6B6",
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#16213E",
    title: "#E8E8E8",
    inputBackground: "#0F3460",
    inputText: "#E8E8E8",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D2D44",
    cancelText: "#A0A0A0",
    confirmButton: "#E94560", // 统一使用你 dark 模式的按钮色
    confirmText: "#fff",
    buttonDisabled: "#8B3A3A",
  },
} as const;

const EXPANDABLE_TAG_LIST_THEME = {
  light: { subtitle: "#636E72" },
  dark: { subtitle: "#A0A0A0" },
} as const;

const SEARCH_BAR_THEME = {
  light: {
    // 采用与首页一致的淡橙暖色背景
    background: "#FFF8F3",
    icon: "#636E72",
    placeholder: "#B2BEC3",
    text: "#2D3436",
    // 边框稍微加深一点，增强输入框的轮廓感
    border: "#F1E1D5",
    clearIcon: "#B2BEC3",
  },
  dark: {
    // 采用与首页一致的深蓝色背景
    background: "#1A1A2E",
    icon: "#A0A0A0",
    placeholder: "#636E72",
    text: "#E8E8E8",
    // 深色模式下的边框颜色
    border: "#252545",
    clearIcon: "#A0A0A0",
  },
} as const;

const EDITABLE_ATTRIBUTE_THEME = {
  light: {
    // ... 你原有的 gender 和 status 颜色
    maleBg: "#E0F2FE",
    maleText: "#0284C7",
    femaleBg: "#FCE7F3",
    femaleText: "#DB2777",
    neuteredBg: "#DCFCE7",
    neuteredText: "#166534",
    unneuteredBg: "#FFEDD5",
    unneuteredText: "#9A3412",
    neutralBg: "#F1F5F9",
    neutralText: "#636E72",
    campusBg: "#D1FAE5",
    campusText: "#059669",
    reservedBg: "#EDE9FE",
    reservedText: "#7C3AED",
    graduatedBg: "#FEF3C7",
    graduatedText: "#D97706",
    deceasedBg: "#F3F4F6",
    deceasedText: "#4B5563",

    // --- 新增品种颜色 (Breeds) ---
    dragonLiBg: "#E7E5E4",
    dragonLiText: "#44403C", // 灰褐（狸花）
    gingerTabbyBg: "#FFEDD5",
    gingerTabbyText: "#9A3412", // 暖橙（橘猫）
    tuxedoCatBg: "#F1F5F9",
    tuxedoCatText: "#1E293B", // 蓝黑（奶牛）
    calicoCatBg: "#FEF3C7",
    calicoCatText: "#92400E", // 琥珀（三花）
    tortoiseshellCatBg: "#F5F5F4",
    tortoiseshellCatText: "#292524", // 深褐（玳瑁）
    pureWhiteBg: "#F8FAFC",
    pureWhiteText: "#64748B", // 纯白（白猫）
    pureBlackBg: "#334155",
    pureBlackText: "#F1F5F9", // 炭黑（黑猫）
    shandongLionBg: "#FFF7ED",
    shandongLionText: "#C2410C", // 金黄（狮子猫）
    auspiciousBlackBg: "#450A0A",
    auspiciousBlackText: "#FECACA", // 红黑（玄猫）
    jianzhouQuadEarBg: "#ECFDF5",
    jianzhouQuadEarText: "#065F46", // 墨绿（简州）
    yellowTabbyBg: "#FEF9C3",
    yellowTabbyText: "#854D0E", // 明黄（黄狸）
    mixedBreedBg: "#F3F4F6",
    mixedBreedText: "#374151", // 中性灰（其他）

    background: "#FFF8F3",
    card: "#ffffff",
    text: "#2D3436",
    subtitle: "#636E72",
    confirmButton: "#FF6B6B",
    overlay: "rgba(0, 0, 0, 0.4)",
    indicator: "#DDDDDD",
    // --- 新增 UI 交互颜色 ---
    itemBg: "rgba(0,0,0,0.02)",
    selectedItemBg: "#F1F5F9", // 对应之前的 colors.neutralBg
    searchBg: "#F1F5F9",
    cancelBtnBg: "#F1F5F9",
  },
  dark: {
    // ... 你原有的 gender 和 status 颜色
    maleBg: "#0C4A6E",
    maleText: "#7DD3FC",
    femaleBg: "#701A75",
    femaleText: "#F9A8D4",
    neuteredBg: "#064E3B",
    neuteredText: "#6EE7B7",
    unneuteredBg: "#7C2D12",
    unneuteredText: "#FDBA74",
    neutralBg: "#334155",
    neutralText: "#A0A0A0",
    campusBg: "#064E3B",
    campusText: "#34D399",
    reservedBg: "#4C1D95",
    reservedText: "#A78BFA",
    graduatedBg: "#78350F",
    graduatedText: "#FBBF24",
    deceasedBg: "#374151",
    deceasedText: "#9CA3AF",

    // --- 新增品种颜色 (Breeds) ---
    dragonLiBg: "#44403C",
    dragonLiText: "#D6D3D1",
    gingerTabbyBg: "#7C2D12",
    gingerTabbyText: "#FDBA74",
    tuxedoCatBg: "#1E293B",
    tuxedoCatText: "#CBD5E1",
    calicoCatBg: "#78350F",
    calicoCatText: "#FCD34D",
    tortoiseshellCatBg: "#292524",
    tortoiseshellCatText: "#D6D3D1",
    pureWhiteBg: "#475569",
    pureWhiteText: "#F8FAFC",
    pureBlackBg: "#0F172A",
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

    background: "#1A1A2E",
    card: "#16213E",
    text: "#E8E8E8",
    subtitle: "#A0A0A0",
    confirmButton: "#E94560",
    overlay: "rgba(0, 0, 0, 0.6)",
    indicator: "#555555",
    // --- 新增 UI 交互颜色 ---
    itemBg: "rgba(255,255,255,0.02)",
    selectedItemBg: "rgba(255,255,255,0.05)",
    searchBg: "#334155", // 对应之前的 colors.neutralBg
    cancelBtnBg: "#334155",
  },
} as const;

const PROFILE_THEME = {
  light: {
    container: "#FFF8F3",
    card: "#FFFFFF",
    headerBg: "#FFFFFF",
    avatarBg: "#FFFFFF", // 新增
    title: "#2D3436",
    subtitle: "#636E72",
    iconDefault: "#636E72",
    iconHighlight: "#FF6B6B",
    logout: "#FF6B6B",
    border: "#F1F2F6",
    shadow: "#000000", // 新增
  },
  dark: {
    container: "#1A1A2E",
    card: "#16213E",
    headerBg: "#16213E",
    avatarBg: "#1A1A2E", // 新增
    title: "#E8E8E8",
    subtitle: "#A0A0A0",
    iconDefault: "#A0A0A0",
    iconHighlight: "#E94560",
    logout: "#E94560",
    border: "#1F2937",
    shadow: "#000000", // 深色模式通常阴影更深或透明度更低
  },
} as const;

const MENU_ITEM_THEME = {
  light: {
    card: "#FFFFFF",
    border: "#F1F2F6",
    logout: "#FF6B6B",
    iconDefault: "#636E72",
    title: "#2D3436",
    subtitle: "#636E72",
  },
  dark: {
    card: "#16213E",
    border: "#1F2937",
    logout: "#E94560",
    iconDefault: "#A0A0A0",
    title: "#E8E8E8",
    subtitle: "#A0A0A0",
  },
} as const;

const CAT_IMAGE_UPLOAD_MODAL_THEME = {
  light: {
    overlay: "rgba(0, 0, 0, 0.4)",
    background: "#fff",
    title: "#2D3436",
    inputBackground: "#F2F2F7",
    inputText: "#2D3436",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F2F7",
    cancelText: "#636E72",
    confirmButton: "#FF6B6B",
    confirmText: "#fff",
    buttonDisabled: "#FFB6B6",
    badgeBackground: "rgba(0, 0, 0, 0.5)", // 用于重选标签
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#16213E",
    title: "#E8E8E8",
    inputBackground: "#0F3460",
    inputText: "#E8E8E8",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D2D44",
    cancelText: "#A0A0A0",
    confirmButton: "#E94560",
    confirmText: "#fff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
  },
} as const;

const ADD_CAT_THEME = {
  light: {
    overlay: "rgba(0, 0, 0, 0.4)",
    background: "#fff",
    title: "#2D3436",
    inputBackground: "#F2F2F7",
    inputText: "#2D3436",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#F2F2F7",
    cancelText: "#636E72",
    confirmButton: "#FF6B6B", // 统一使用你主题中的主红色
    confirmText: "#fff",
    buttonDisabled: "#FFB6B6",
    badgeBackground: "rgba(0, 0, 0, 0.5)", // 用于重选标签
    switchThumbActive: "#fff",
    switchThumbInactive: "#f4f3f4",
    switchTrackInactive: "#D1D1D6", // 灰色轨道
  },
  dark: {
    overlay: "rgba(0, 0, 0, 0.6)",
    background: "#16213E",
    title: "#E8E8E8",
    inputBackground: "#0F3460",
    inputText: "#E8E8E8",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    errorText: "#FF6B6B",
    cancelButton: "#2D2D44",
    cancelText: "#A0A0A0",
    confirmButton: "#E94560", // 统一使用你 dark 模式的按钮色
    confirmText: "#fff",
    buttonDisabled: "#8B3A3A",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
    switchThumbActive: "#fff",
    switchThumbInactive: "#CED4DA",
    switchTrackInactive: "#2D2D44",
  },
} as const;

const IMAGE_PICKER_THEME = {
  light: {
    background: "#fff",
    inputBackground: "#F2F2F7",
    inputPlaceholder: "#999999",
    inputBorderError: "#FF6B6B",
    confirmButton: "#FF6B6B",
    confirmText: "#fff",
    badgeBackground: "rgba(0, 0, 0, 0.5)",
    title: "#2D3436",
  },
  dark: {
    background: "#16213E",
    inputBackground: "#0F3460",
    inputPlaceholder: "#A0A0A0",
    inputBorderError: "#FF6B6B",
    confirmButton: "#E94560",
    confirmText: "#fff",
    badgeBackground: "rgba(0, 0, 0, 0.7)",
    title: "#E8E8E8",
  },
} as const;

// 统一在文件末尾具名导出
export {
  LOGIN_THEME,
  REGISTER_THEME,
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
};
