module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: ['./tsconfig.eslint.json']
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'standard-with-typescript'
  ],
  env: {
    node: true,
    es2022: true
  },
  rules: {
    '@typescript-eslint/consistent-type-definitions': 'off'
  }
}
