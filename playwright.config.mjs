import { defineConfig } from '@playwright/test';

// Em ambientes sem `npx playwright install chromium`, aponte para um Chrome/Chromium existente:
//   PW_CHROMIUM_PATH=/caminho/do/chromium npm test
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: './tests',
  // Snapshots ficam em tests/__screenshots__/<arquivo>/<nome>.png, sem sufixo de SO,
  // para o mesmo baseline valer em macOS e Linux (tolerância absorve antialiasing).
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled', caret: 'hide' },
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // O carrossel tem autoplay e o menu anima; movimento reduzido deixa a captura estável.
    reducedMotion: 'reduce',
    locale: 'pt-BR',
    launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : {},
  },
  webServer: {
    command: 'node server.mjs',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
