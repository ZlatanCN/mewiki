// https://docs.expo.dev/guides/using-eslint/
import { defineConfig } from "eslint/config";
import expoConfig from "eslint-config-expo/flat.js";
import prettierRecommended from "eslint-plugin-prettier/recommended";
import unusedImports from "eslint-plugin-unused-imports";
import reactNative from "eslint-plugin-react-native";

export default defineConfig([
  expoConfig,
  prettierRecommended,
  {
    ignores: ["dist/*"],
  },
  {
    plugins: {
      "unused-imports": unusedImports,
      "react-native": reactNative,
    },
    settings: {
      "react-native/style-sheet-object-names": ["StyleSheet"],
    },
    rules: {
      "import/order": "error",
      "unused-imports/no-unused-imports": "error",
      "react-native/no-unused-styles": "error",
      "react-native/sort-styles": "error",
      "react/jsx-sort-props": [
        "error",
        {
          callbacksLast: true,
          shorthandFirst: true,
          ignoreCase: true,
        },
      ],
      "react/self-closing-comp": "error",
    },
  },
]);
