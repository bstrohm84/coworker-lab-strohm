module.exports = {
  root: true,
  extends: 'airbnb-base',
  env: {
    browser: true,
    es2021: true,
  },
  parser: '@babel/eslint-parser',
  parserOptions: {
    allowImportExportEverywhere: true,
    sourceType: 'module',
    requireConfigFile: false,
  },
  overrides: [{
    files: ['test/**/*.mjs'],
    env: { node: true, es2021: true },
    rules: { 'no-console': 'off', 'no-script-url': 'off' },
  }, {
    files: ['scripts/data.js'],
    rules: { 'no-await-in-loop': 'off' },
  }],
  rules: {
    'import/extensions': ['error', { js: 'always', mjs: 'always' }], // require explicit module extensions
    'linebreak-style': ['error', 'unix'], // enforce unix linebreaks
    'no-param-reassign': [2, { props: false }], // allow modifying properties of param
  },
};
