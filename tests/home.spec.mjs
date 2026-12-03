import { test, expect } from '@playwright/test';

// Larguras do roteiro de VERIFICACAO.md (1440, 390, 320) + tablet 768.
const viewports = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-320', width: 320, height: 640 },
];

async function openHome(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  return errors;
}

const hasHorizontalOverflow = page =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

for (const vp of viewports) {
  test.describe(`home @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    const isMobile = vp.width <= 700; // breakpoint do CSS: max-width 700px

    test('carrega sem erros, sem rolagem horizontal e com fonte Jost', async ({ page }) => {
      const errors = await openHome(page);
      await expect(page.locator('h1')).toContainText('MADE');
      await expect(page.locator('.wordmark').first()).toBeVisible();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      expect(await page.evaluate(() => document.fonts.check('16px Jost'))).toBe(true);
      // Imagens locais carregadas (sem imagem quebrada)
      const broken = await page.evaluate(() =>
        [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
    });

    test('sem overflow horizontal após rolar a página inteira', async ({ page }) => {
      await openHome(page);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo(0, y);
          await new Promise(r => setTimeout(r, 30));
        }
        window.scrollTo(0, 0);
      });
      expect(await hasHorizontalOverflow(page)).toBe(false);
    });

    test('navegação: menu mobile ou menu desktop conforme largura', async ({ page }) => {
      await openHome(page);
      if (isMobile) {
        await page.getByRole('button', { name: 'Abrir menu' }).click();
        const dlg = page.locator('#menu-dialog');
        await expect(dlg).toBeVisible();
        await dlg.getByRole('button', { name: 'Fechar menu' }).click();
        await expect(dlg).toBeHidden();
      } else {
        await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeHidden();
      }
    });

    test('regressão visual: topo da página (above the fold)', async ({ page }) => {
      await openHome(page);
      await expect(page).toHaveScreenshot(`topo-${vp.name}.png`);
    });

    test('regressão visual: página inteira', async ({ page }) => {
      await openHome(page);
      // Carrega imagens lazy antes de capturar.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo(0, y);
          await new Promise(r => setTimeout(r, 40));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`pagina-${vp.name}.png`, { fullPage: true });
    });
  });
}

// ---- Fluxos funcionais do roteiro (smoke), em desktop e mobile ----
for (const vp of [viewports[0], viewports[2]]) {
  test.describe(`smoke @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('busca por legging, produto, tamanho M, sacola, subtotal e remoção', async ({ page }) => {
      await openHome(page);
      await page.getByRole('button', { name: 'Buscar produtos' }).click();
      await page.locator('#search-input').fill('legging');
      const result = page.locator('#search-results .search-result');
      await expect(result).toHaveCount(1);
      await expect(result).toContainText('NICA Legging 01');
      await result.click();

      const dlg = page.locator('#product-dialog');
      await expect(dlg).toBeVisible();
      const add = dlg.locator('#add-to-bag');
      await expect(add).toBeDisabled();
      await dlg.getByRole('button', { name: 'M', exact: true }).click();
      await expect(add).toBeEnabled();
      await add.click();
      await expect(page.locator('.bag-count')).toHaveText('(1)');

      await page.getByRole('button', { name: 'Abrir sacola' }).click();
      const bag = page.locator('#bag-dialog');
      await expect(bag.locator('.bag-total')).toContainText(/349,00/);
      await expect(bag.locator('.bag-item')).toContainText('M');
      await bag.getByRole('button', { name: /Remover NICA Legging 01/ }).click();
      await expect(page.locator('.bag-count')).toHaveText('(0)');
      await expect(bag).toContainText('Sua sacola está esperando');
    });

    test('busca sem resultado mostra mensagem vazia', async ({ page }) => {
      await openHome(page);
      await page.getByRole('button', { name: 'Buscar produtos' }).click();
      await page.locator('#search-input').fill('zzzz');
      await expect(page.locator('#search-results')).toContainText('Nenhum produto encontrado');
    });

    test('formulário NICA Club valida e-mail e informa que nada foi enviado', async ({ page }) => {
      await openHome(page);
      const input = page.locator('#club-email');
      await input.scrollIntoViewIfNeeded();
      await page.getByRole('button', { name: 'Participar do NICA Club' }).click();
      expect(await input.evaluate(e => e.validity.valueMissing)).toBe(true);
      await expect(page.locator('#club-feedback')).toBeEmpty();
      await input.fill('luiz@example.com');
      await page.getByRole('button', { name: 'Participar do NICA Club' }).click();
      await expect(page.locator('#club-feedback')).toContainText('Nenhum cadastro foi enviado');
    });

    test('conta abre diálogo informativo e fecha', async ({ page }) => {
      await openHome(page);
      if (vp.width <= 700) {
        await page.getByRole('button', { name: 'Abrir menu' }).click();
        await page.locator('#menu-dialog').getByRole('button', { name: 'Minha conta' }).click();
      } else {
        await page.locator('.header-actions .account').click();
      }
      const dlg = page.locator('#account-dialog');
      await expect(dlg).toBeVisible();
      await dlg.getByRole('button', { name: 'Continuar explorando' }).click();
      await expect(dlg).toBeHidden();
    });
  });
}

test.describe('carrossel Novidades', () => {
  test('desktop 1440: 4 itens visíveis, 8 no total, favorito alterna estado', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);
    const carousel = page.locator('.nica-carousel');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel.locator('.product-card')).toHaveCount(8);
    const visible = await carousel.locator('.product-card').evaluateAll(cards => {
      const view = cards[0].closest('.nica-carousel').getBoundingClientRect();
      return cards.filter(c => { const r = c.getBoundingClientRect(); return r.left >= view.left - 2 && r.right <= view.right + 2; }).length;
    });
    expect(visible).toBe(4);

    const fav = carousel.locator('[data-favorite]').first();
    await expect(fav).toHaveAttribute('aria-pressed', 'false');
    await fav.click();
    await expect(fav).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.toast')).toContainText('favoritos');
    await expect(carousel).toHaveScreenshot('carrossel-desktop-1440.png', { mask: [page.locator('.toast')] });
  });

  test('mobile 390 (touch): 1 item visível, sem overflow e setas ocultas', async ({ browser }) => {
    // Setas só somem em dispositivos sem hover (@media hover:none), por isso contexto com toque.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', baseURL: 'http://127.0.0.1:4173' });
    const page = await context.newPage();
    await openHome(page);
    const carousel = page.locator('.nica-carousel');
    await carousel.scrollIntoViewIfNeeded();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await expect(carousel.locator('.carousel-arrow').first()).toBeHidden();
    await expect(carousel).toHaveScreenshot('carrossel-mobile-390.png');
    await context.close();
  });
});
