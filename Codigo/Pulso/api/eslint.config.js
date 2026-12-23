const js = require('@eslint/js');
const prettier = require('eslint-config-prettier');

// O pacote `globals` não é dependência da API; os globais usados são declarados aqui.
const nodeGlobals = {
    require: 'readonly',
    module: 'writable',
    exports: 'writable',
    __dirname: 'readonly',
    __filename: 'readonly',
    process: 'readonly',
    Buffer: 'readonly',
    console: 'readonly',
    global: 'readonly',
    setTimeout: 'readonly',
    clearTimeout: 'readonly',
    setInterval: 'readonly',
    clearInterval: 'readonly',
    setImmediate: 'readonly',
    clearImmediate: 'readonly',
    queueMicrotask: 'readonly',
    structuredClone: 'readonly',
    URL: 'readonly',
    URLSearchParams: 'readonly',
    TextEncoder: 'readonly',
    TextDecoder: 'readonly',
    AbortController: 'readonly',
    AbortSignal: 'readonly',
    fetch: 'readonly',
    Request: 'readonly',
    Response: 'readonly',
    Headers: 'readonly',
    FormData: 'readonly',
    Blob: 'readonly',
    File: 'readonly',
    atob: 'readonly',
    btoa: 'readonly',
    performance: 'readonly',
    crypto: 'readonly',
};

const jestGlobals = {
    jest: 'readonly',
    describe: 'readonly',
    it: 'readonly',
    test: 'readonly',
    expect: 'readonly',
    beforeAll: 'readonly',
    afterAll: 'readonly',
    beforeEach: 'readonly',
    afterEach: 'readonly',
    fit: 'readonly',
    xit: 'readonly',
    xdescribe: 'readonly',
    xtest: 'readonly',
};

module.exports = [
    {
        ignores: ['node_modules/**', 'coverage/**', 'prisma/migrations/**', 'Documents/**', 'generated/**'],
    },
    js.configs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 2024,
            sourceType: 'commonjs',
            globals: nodeGlobals,
        },
        rules: {
            'no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrors: 'none',
                    ignoreRestSiblings: true,
                },
            ],
        },
    },
    {
        files: ['tests/**/*.js', '**/__mocks__/**/*.js'],
        languageOptions: {
            globals: { ...nodeGlobals, ...jestGlobals },
        },
    },
    prettier,
];
