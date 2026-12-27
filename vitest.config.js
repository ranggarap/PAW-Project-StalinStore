const { defineConfig, configDefaults } = require('vitest/config');

/**
 * Konfigurasi Vitest untuk Stalin Store.
 * - Unit test dan integration test berada di folder terpisah.
 * - Skrip lama (tests/crud.test.js) tidak dijalankan oleh Vitest karena
 *   menggunakan process.exit dan setTimeout sendiri; tetap tersedia melalui
 *   perintah `npm run test:legacy`.
 */
module.exports = defineConfig({
    test: {
        globals: true,
        environment: 'node',
        setupFiles: ['./tests/setup/test-setup.js'],
        include: ['tests/**/*.test.js'],
        exclude: [...configDefaults.exclude, 'tests/crud.test.js'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html', 'json-summary', 'lcov'],
            reportsDirectory: './coverage',
            include: [
                'app.js',
                'controllers/**/*.js',
                'services/**/*.js',
                'models/**/*.js',
                'middlewares/**/*.js',
                'utils/**/*.js',
                'routes/**/*.js',
                'config/appConfig.js',
                'config/gemini.js'
            ],
            exclude: [
                'tests/**',
                'coverage/**',
                'node_modules/**'
            ]
        }
    }
});
