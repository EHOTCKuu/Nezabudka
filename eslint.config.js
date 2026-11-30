// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const { allExtensions } = require('eslint-config-expo/flat/utils/extensions');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    settings: {
      // eslint-config-expo задаёт typescript-резолвер в core-конфиге, но секция
      // flat/default.js перезаписывает import/resolver только node-резолвером,
      // из-за чего перестаёт работать алиас '@/*' из tsconfig.json.
      // Возвращаем typescript-резолвер, чтобы импорты вида '@/...' корректно разрешались.
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
        node: { extensions: allExtensions },
      },
    },
  },
]);
