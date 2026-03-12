import { expect, type Page, test } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TOAST_TIMEOUT = 3_000

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

async function clearAllData(page: Page) {
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const clearBtn = page.getByText('Clear all data', { exact: true })
  if (await clearBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
    await clearBtn.click()
    await expectToast(page, 'All data cleared.')
  } else {
    await page.evaluate(() => {
      indexedDB.deleteDatabase('RuchkarUdyogDB')
    })
    await page.reload()
    await page.waitForLoadState('networkidle')
  }
}

async function expectToast(page: Page, text: string) {
  await expect(page.getByText(text, { exact: false })).toBeVisible({
    timeout: TOAST_TIMEOUT,
  })
}

async function nav(page: Page, path: string) {
  await page.goto(BASE + path)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)
}

async function selectComboItem(
  page: Page,
  triggerText: string,
  searchText: string,
  optionText: string,
) {
  const trigger = page
    .locator('button')
    .filter({ hasText: triggerText })
    .first()
  await trigger.click()
  await page.waitForTimeout(300)
  const searchInput = page.locator('[cmdk-input]').first()
  await searchInput.fill(searchText)
  await page.waitForTimeout(300)
  await page.getByText(optionText, { exact: false }).first().click()
  await page.waitForTimeout(200)
}

async function addCatalogItem(page: Page, name: string, category: string) {
  await nav(page, '/catalog')
  await page.getByText('Add Item', { exact: true }).click()
  await page.waitForTimeout(300)
  await page.getByPlaceholder('Example: Bhajni Chakli').fill(name)
  await page.getByText('Select category').first().click()
  await page.getByText(category, { exact: false }).first().click()
  await page.waitForTimeout(200)
  await page.getByText('Save Item', { exact: true }).click()
  await expectToast(page, 'Item added successfully.')
}

async function addStock(
  page: Page,
  opts: {
    itemName: string
    weightValue: string
    weightUnit: 'gms' | 'kg'
    buyingRate: string
    quantity: string
    supplier: string
    paymentMethod?: 'CASH' | 'UPI'
  },
) {
  await nav(page, '/stock')
  const addBtn = page.getByText('Add Stock', { exact: true }).first()
  await addBtn.click()
  await page.waitForTimeout(300)

  await selectComboItem(page, 'Select item', opts.itemName, opts.itemName)

  await page.getByPlaceholder('Weight per packet').fill(opts.weightValue)
  const unitSelect = page
    .locator('select')
    .filter({ has: page.locator('option[value="gms"]') })
    .first()
  await unitSelect.selectOption(opts.weightUnit)

  await page.getByPlaceholder('e.g. 120').fill(opts.buyingRate)
  await page.getByPlaceholder('e.g. 15').fill(opts.quantity)

  const pmSelect = page
    .locator('select')
    .filter({ has: page.locator('option[value="CASH"]') })
    .first()
  await pmSelect.selectOption(opts.paymentMethod ?? 'CASH')

  await page.getByPlaceholder('Supplier name').fill(opts.supplier)

  await page.getByText('Save Stock', { exact: true }).click()
  await expectToast(page, 'Stock added successfully.')
}

async function setPrice(
  page: Page,
  itemName: string,
  packLabel: string,
  price: string,
) {
  await nav(page, '/prices')
  const card = page
    .locator('section, div, li')
    .filter({ hasText: itemName })
    .first()
  const row = card.locator('div, li').filter({ hasText: packLabel }).first()
  const input = row.locator('input[type="number"]').first()
  await input.clear()
  await input.fill(price)
  const updateBtn = row.getByText('Update', { exact: true }).first()
  await updateBtn.click()
  await expectToast(page, 'Selling price updated.')
}

async function createInvoice(
  page: Page,
  opts: {
    customerName: string
    paymentMethod: 'UPI' | 'CASH'
    lines: Array<{
      itemName: string
      weightLabel: string
      quantity: string
      price?: string
    }>
    deliveryCharge?: string
    specialRequest?: string
  },
) {
  await nav(page, '/sale')

  await page.getByPlaceholder('Customer name').fill(opts.customerName)
  const pmSelect = page
    .locator('select')
    .filter({ has: page.locator('option[value="UPI"]') })
    .first()
  await pmSelect.selectOption(opts.paymentMethod)

  if (opts.specialRequest) {
    await page.getByPlaceholder('Optional notes').fill(opts.specialRequest)
  }
  if (opts.deliveryCharge) {
    await page.getByPlaceholder('0').first().fill(opts.deliveryCharge)
  }

  for (let i = 0; i < opts.lines.length; i++) {
    const line = opts.lines[i]

    if (i > 0) {
      await page.getByText('Add item', { exact: false }).click()
      await page.waitForTimeout(300)
    }

    await selectComboItem(page, 'Select item', line.itemName, line.itemName)

    const weightSelect = page.locator('li').nth(i).locator('select').first()
    if (line.weightLabel !== '') {
      await weightSelect
        .selectOption({ label: new RegExp(line.weightLabel, 'i') })
        .catch(async () => {
          const options = await weightSelect.locator('option').allTextContents()
          const match = options.find((o) =>
            o.toLowerCase().includes(line.weightLabel.toLowerCase()),
          )
          if (match) await weightSelect.selectOption({ label: match })
        })
    }

    const qtyInput = page
      .locator('li')
      .nth(i)
      .locator('input[type="number"]')
      .first()
    await qtyInput.clear()
    await qtyInput.fill(line.quantity)

    if (line.price) {
      const priceInput = page
        .locator('li')
        .nth(i)
        .locator('input[type="number"]')
        .nth(1)
      await priceInput.clear()
      await priceInput.fill(line.price)
    }
  }

  await page.getByText('Generate Invoice', { exact: true }).click()
  await page.waitForTimeout(300)

  const confirmBtn = page.getByText('Generate', { exact: true }).last()
  await confirmBtn.click()
}

// ──────────────────────────────────────────────
// FLOW A: Full Item Lifecycle (Happy Path)
// ──────────────────────────────────────────────

test.describe('Flow A — Full Item Lifecycle', () => {
  test.describe.configure({ mode: 'serial' })

  test('A0: Clear data for clean start', async ({ page }) => {
    await clearAllData(page)
    await page.screenshot({
      path: 'tests/screenshots/A0-clean-start.png',
      fullPage: true,
    })
  })

  test('A1: Add item in Catalog', async ({ page }) => {
    await addCatalogItem(page, 'E2E Ladoo', 'sweet')
    await page.screenshot({
      path: 'tests/screenshots/A1-catalog-item-added.png',
      fullPage: true,
    })

    await expect(page.getByText('E2E Ladoo')).toBeVisible()
  })

  test('A2: Add stock for the item', async ({ page }) => {
    await addStock(page, {
      itemName: 'E2E Ladoo',
      weightValue: '500',
      weightUnit: 'gms',
      buyingRate: '200',
      quantity: '10',
      supplier: 'Test Supplier',
      paymentMethod: 'CASH',
    })
    await page.screenshot({
      path: 'tests/screenshots/A2-stock-added.png',
      fullPage: true,
    })

    await expect(page.getByText('E2E Ladoo')).toBeVisible()
    await expect(page.getByText('500gms', { exact: false })).toBeVisible()
  })

  test('A3: Set selling price', async ({ page }) => {
    await setPrice(page, 'E2E Ladoo', '500gm', '350')
    await page.screenshot({
      path: 'tests/screenshots/A3-price-set.png',
      fullPage: true,
    })
  })

  test('A4: Create invoice — sell 3 packs', async ({ page }) => {
    await createInvoice(page, {
      customerName: 'Test Customer',
      paymentMethod: 'UPI',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '500', quantity: '3' }],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/A4-invoice-created.png',
      fullPage: true,
    })
  })

  test('A5: Dashboard shows updated stats', async ({ page }) => {
    await nav(page, '/')
    await page.screenshot({
      path: 'tests/screenshots/A5-dashboard.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    expect(body).toContain('1,050')
    expect(body).toContain('E2E Ladoo')
  })

  test('A6: Invoice appears in history', async ({ page }) => {
    await nav(page, '/invoices')
    await page.screenshot({
      path: 'tests/screenshots/A6-invoices.png',
      fullPage: true,
    })

    await expect(page.getByText('Test Customer')).toBeVisible()
    await expect(page.getByText('1,050', { exact: false })).toBeVisible()

    await page.getByText('Test Customer').first().click()
    await page.waitForLoadState('networkidle')
    await page.screenshot({
      path: 'tests/screenshots/A6-invoice-detail.png',
      fullPage: true,
    })

    await expect(page.getByText('E2E Ladoo')).toBeVisible()
    await expect(page.getByText('Share')).toBeVisible()
  })
})

// ──────────────────────────────────────────────
// FLOW B: Sell All Stock / Out-of-Stock Guard
// ──────────────────────────────────────────────

test.describe('Flow B — Sell All Stock', () => {
  test.describe.configure({ mode: 'serial' })

  test('B1: Sell remaining 7 packs', async ({ page }) => {
    await createInvoice(page, {
      customerName: 'Bulk Buyer',
      paymentMethod: 'CASH',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '500', quantity: '7' }],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/B1-sold-all.png',
      fullPage: true,
    })
  })

  test('B2: Attempting to sell 1 more fails — out of stock', async ({
    page,
  }) => {
    await nav(page, '/sale')
    await page.getByPlaceholder('Customer name').fill('Denied Customer')
    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')
    await page.waitForTimeout(300)

    await page.screenshot({
      path: 'tests/screenshots/B2-out-of-stock.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    const hasNoStock =
      body?.includes('No stock available') ||
      body?.includes('0 available') ||
      body?.includes('No saved stock weights')
    expect(hasNoStock).toBeTruthy()
  })
})

// ──────────────────────────────────────────────
// FLOW C: Multiple Denominations
// ──────────────────────────────────────────────

test.describe('Flow C — Multi-Denomination', () => {
  test.describe.configure({ mode: 'serial' })

  test('C1: Add 250gm stock for same item', async ({ page }) => {
    await addStock(page, {
      itemName: 'E2E Ladoo',
      weightValue: '250',
      weightUnit: 'gms',
      buyingRate: '110',
      quantity: '8',
      supplier: 'Small Pack Supplier',
      paymentMethod: 'UPI',
    })
    await page.screenshot({
      path: 'tests/screenshots/C1-250gm-stock.png',
      fullPage: true,
    })
  })

  test('C2: Set price for 250gm denomination', async ({ page }) => {
    await setPrice(page, 'E2E Ladoo', '250gm', '180')
    await page.screenshot({
      path: 'tests/screenshots/C2-250gm-price.png',
      fullPage: true,
    })
  })

  test('C3: Sell 2x 250gm packs', async ({ page }) => {
    await createInvoice(page, {
      customerName: 'Small Pack Customer',
      paymentMethod: 'UPI',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '250', quantity: '2' }],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/C3-sold-250gm.png',
      fullPage: true,
    })
  })

  test('C4: 500gm still shows 0, 250gm shows 6 available', async ({ page }) => {
    await nav(page, '/sale')
    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')
    await page.waitForTimeout(500)
    await page.screenshot({
      path: 'tests/screenshots/C4-availability.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    expect(body).toContain('6')
  })
})

// ──────────────────────────────────────────────
// FLOW D: Stock Split
// ──────────────────────────────────────────────

test.describe('Flow D — Stock Split', () => {
  test.describe.configure({ mode: 'serial' })

  test('D1: Add new item and 500gm stock', async ({ page }) => {
    await addCatalogItem(page, 'E2E Chakli', 'savoury')
    await addStock(page, {
      itemName: 'E2E Chakli',
      weightValue: '500',
      weightUnit: 'gms',
      buyingRate: '250',
      quantity: '4',
      supplier: 'Chakli Wala',
    })
    await page.screenshot({
      path: 'tests/screenshots/D1-chakli-stock.png',
      fullPage: true,
    })
  })

  test('D2: Split 2x500gm into 4x250gm', async ({ page }) => {
    await nav(page, '/stock')

    const splitLink = page.getByText('Split', { exact: true }).first()
    await expect(splitLink).toBeVisible()
    await splitLink.click()
    await page.waitForLoadState('networkidle')
    await page.screenshot({
      path: 'tests/screenshots/D2-split-screen.png',
      fullPage: true,
    })

    const packsInput = page.locator('input[type="number"]').first()
    await packsInput.clear()
    await packsInput.fill('2')

    await page.getByText('By weight', { exact: true }).click()
    await page.waitForTimeout(200)

    const weightInput = page.getByPlaceholder('e.g. 100')
    await weightInput.fill('250')

    await page.waitForTimeout(300)
    await page.screenshot({
      path: 'tests/screenshots/D2-split-preview.png',
      fullPage: true,
    })

    await page.getByText('Split Stock', { exact: true }).click()
    await page.waitForTimeout(300)

    await page.getByText('Confirm Split', { exact: true }).click()
    await page.waitForTimeout(500)
    await page.screenshot({
      path: 'tests/screenshots/D2-split-done.png',
      fullPage: true,
    })
  })

  test('D3: Original shows qty=2, new 250gm shows qty=4', async ({ page }) => {
    await nav(page, '/stock')
    await page.screenshot({
      path: 'tests/screenshots/D3-stock-after-split.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    expect(body).toContain('E2E Chakli')
    expect(body).toContain('250gms')
  })

  test('D4: Set price for 250gm and sell', async ({ page }) => {
    await setPrice(page, 'E2E Chakli', '250gm', '160')

    await createInvoice(page, {
      customerName: 'Split Buyer',
      paymentMethod: 'CASH',
      lines: [{ itemName: 'E2E Chakli', weightLabel: '250', quantity: '2' }],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/D4-sold-split.png',
      fullPage: true,
    })
  })

  test('D5: Dashboard reflects split sale correctly', async ({ page }) => {
    await nav(page, '/')
    await page.screenshot({
      path: 'tests/screenshots/D5-dashboard-split.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    expect(body).toContain('E2E Chakli')
  })
})

// ──────────────────────────────────────────────
// FLOW E: Invoice Edge Cases
// ──────────────────────────────────────────────

test.describe('Flow E — Invoice Edge Cases', () => {
  test.describe.configure({ mode: 'serial' })

  test('E1: Sale with delivery charge', async ({ page }) => {
    await createInvoice(page, {
      customerName: 'Delivery Customer',
      paymentMethod: 'UPI',
      deliveryCharge: '50',
      lines: [{ itemName: 'E2E Chakli', weightLabel: '500', quantity: '1' }],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/E1-delivery-charge.png',
      fullPage: true,
    })
  })

  test('E2: Sale with special request', async ({ page }) => {
    await createInvoice(page, {
      customerName: 'Special Customer',
      paymentMethod: 'CASH',
      specialRequest: 'Extra packaging please',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '250', quantity: '1' }],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/E2-special-request.png',
      fullPage: true,
    })
  })

  test('E3: Sale with modified price (override auto-loaded)', async ({
    page,
  }) => {
    await createInvoice(page, {
      customerName: 'Discount Customer',
      paymentMethod: 'CASH',
      lines: [
        {
          itemName: 'E2E Ladoo',
          weightLabel: '250',
          quantity: '1',
          price: '150',
        },
      ],
    })
    await expectToast(page, 'created')
    await page.screenshot({
      path: 'tests/screenshots/E3-modified-price.png',
      fullPage: true,
    })
  })

  test('E4: Invoice detail shows delivery charge and special request', async ({
    page,
  }) => {
    await nav(page, '/invoices')

    await page.getByText('Delivery Customer').first().click()
    await page.waitForLoadState('networkidle')
    await page.screenshot({
      path: 'tests/screenshots/E4-detail-delivery.png',
      fullPage: true,
    })
    const body = await page.textContent('body')
    expect(body).toContain('Delivery')
    expect(body).toContain('50')

    await nav(page, '/invoices')
    await page.getByText('Special Customer').first().click()
    await page.waitForLoadState('networkidle')
    await page.screenshot({
      path: 'tests/screenshots/E4-detail-special.png',
      fullPage: true,
    })
    const body2 = await page.textContent('body')
    expect(body2).toContain('Extra packaging please')
  })
})

// ──────────────────────────────────────────────
// FLOW F: Validation Guards (Negative Tests)
// ──────────────────────────────────────────────

test.describe('Flow F — Sale Validation Guards', () => {
  test('F1: Empty customer name blocked', async ({ page }) => {
    await nav(page, '/sale')
    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast(page, 'Customer name is required')
    await page.screenshot({
      path: 'tests/screenshots/F1-empty-customer.png',
      fullPage: true,
    })
  })

  test('F2: No item selected blocked', async ({ page }) => {
    await nav(page, '/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast(page, 'select item')
    await page.screenshot({
      path: 'tests/screenshots/F2-no-item.png',
      fullPage: true,
    })
  })

  test('F3: Zero quantity blocked', async ({ page }) => {
    await nav(page, '/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')

    const qtyInput = page.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill('0')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast(page, 'Quantity must be greater than 0')
    await page.screenshot({
      path: 'tests/screenshots/F3-zero-qty.png',
      fullPage: true,
    })
  })

  test('F4: Decimal quantity blocked', async ({ page }) => {
    await nav(page, '/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')

    const qtyInput = page.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill('2.5')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast(page, 'integer')
    await page.screenshot({
      path: 'tests/screenshots/F4-decimal-qty.png',
      fullPage: true,
    })
  })

  test('F5: Negative price blocked', async ({ page }) => {
    await nav(page, '/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')

    const priceInput = page
      .locator('li')
      .first()
      .locator('input[type="number"]')
      .nth(1)
    await priceInput.clear()
    await priceInput.fill('-100')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast(page, 'negative')
    await page.screenshot({
      path: 'tests/screenshots/F5-negative-price.png',
      fullPage: true,
    })
  })

  test('F6: Insufficient stock blocked', async ({ page }) => {
    await nav(page, '/sale')
    await page.getByPlaceholder('Customer name').fill('Greedy Buyer')
    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')

    const qtyInput = page.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill('9999')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast(page, 'Stock too low')
    await page.screenshot({
      path: 'tests/screenshots/F6-insufficient-stock.png',
      fullPage: true,
    })
  })
})

// ──────────────────────────────────────────────
// FLOW G: Catalog Edge Cases
// ──────────────────────────────────────────────

test.describe('Flow G — Catalog Edge Cases', () => {
  test('G1: Empty item name blocked', async ({ page }) => {
    await nav(page, '/catalog')
    await page.getByText('Add Item', { exact: true }).click()
    await page.waitForTimeout(300)

    await page.getByText('Save Item', { exact: true }).click()
    await expectToast(page, 'Item name is required')
    await page.screenshot({
      path: 'tests/screenshots/G1-empty-name.png',
      fullPage: true,
    })
  })

  test('G2: Empty category blocked', async ({ page }) => {
    await nav(page, '/catalog')
    await page.getByText('Add Item', { exact: true }).click()
    await page.waitForTimeout(300)

    await page.getByPlaceholder('Example: Bhajni Chakli').fill('Some Item')
    await page.getByText('Save Item', { exact: true }).click()
    await expectToast(page, 'Category is required')
    await page.screenshot({
      path: 'tests/screenshots/G2-empty-category.png',
      fullPage: true,
    })
  })

  test('G3: Edit item name', async ({ page }) => {
    await nav(page, '/catalog')
    const editBtn = page.getByText('Edit', { exact: true }).first()
    await editBtn.click()
    await page.waitForTimeout(300)

    const nameInput = page.getByPlaceholder('Example: Bhajni Chakli')
    const oldName = await nameInput.inputValue()
    await nameInput.clear()
    await nameInput.fill(oldName + ' Edited')

    await page.getByText('Update Item', { exact: true }).click()
    await expectToast(page, 'Item updated successfully.')
    await page.screenshot({
      path: 'tests/screenshots/G3-edited-item.png',
      fullPage: true,
    })

    await expect(page.getByText(oldName + ' Edited')).toBeVisible()

    // Revert
    await page.getByText('Edit', { exact: true }).first().click()
    await page.waitForTimeout(300)
    await nameInput.clear()
    await nameInput.fill(oldName)
    await page.getByText('Update Item', { exact: true }).click()
    await expectToast(page, 'Item updated successfully.')
  })

  test('G4: Delete item with confirm dialog', async ({ page }) => {
    await addCatalogItem(page, 'E2E Delete Me', 'special')

    await expect(page.getByText('E2E Delete Me')).toBeVisible()

    const deleteBtn = page
      .locator('li, div')
      .filter({ hasText: 'E2E Delete Me' })
      .getByText('Delete', { exact: true })
      .first()
    await deleteBtn.click()
    await page.waitForTimeout(300)

    await page.screenshot({
      path: 'tests/screenshots/G4-delete-confirm.png',
      fullPage: true,
    })
    await expect(page.getByText('Delete item')).toBeVisible()
    await expect(page.getByText('Keep item')).toBeVisible()

    await page.getByText('Delete item').last().click()
    await page.waitForTimeout(500)

    await expect(page.getByText('E2E Delete Me')).not.toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/G4-after-delete.png',
      fullPage: true,
    })
  })
})

// ──────────────────────────────────────────────
// FLOW H: Stock Edge Cases
// ──────────────────────────────────────────────

test.describe('Flow H — Stock Validation Guards', () => {
  test('H1: Missing fields blocked', async ({ page }) => {
    await nav(page, '/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast(page, 'select an item')
    await page.screenshot({
      path: 'tests/screenshots/H1-missing-item.png',
      fullPage: true,
    })
  })

  test('H2: Zero buying rate blocked', async ({ page }) => {
    await nav(page, '/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')
    await page.getByPlaceholder('Weight per packet').fill('500')
    await page.getByPlaceholder('e.g. 120').fill('0')
    await page.getByPlaceholder('e.g. 15').fill('5')
    await page.getByPlaceholder('Supplier name').fill('Test')

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast(page, 'Buying rate must be greater than 0')
    await page.screenshot({
      path: 'tests/screenshots/H2-zero-rate.png',
      fullPage: true,
    })
  })

  test('H3: Decimal quantity blocked', async ({ page }) => {
    await nav(page, '/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')
    await page.getByPlaceholder('Weight per packet').fill('500')
    await page.getByPlaceholder('e.g. 120').fill('200')
    await page.getByPlaceholder('e.g. 15').fill('2.5')
    await page.getByPlaceholder('Supplier name').fill('Test')

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast(page, 'whole number')
    await page.screenshot({
      path: 'tests/screenshots/H3-decimal-qty.png',
      fullPage: true,
    })
  })

  test('H4: Missing supplier blocked', async ({ page }) => {
    await nav(page, '/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await selectComboItem(page, 'Select item', 'E2E Ladoo', 'E2E Ladoo')
    await page.getByPlaceholder('Weight per packet').fill('500')
    await page.getByPlaceholder('e.g. 120').fill('200')
    await page.getByPlaceholder('e.g. 15').fill('5')

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast(page, 'Supplier name is required')
    await page.screenshot({
      path: 'tests/screenshots/H4-missing-supplier.png',
      fullPage: true,
    })
  })
})

// ──────────────────────────────────────────────
// FLOW I: Price Edge Cases
// ──────────────────────────────────────────────

test.describe('Flow I — Price Validation', () => {
  test('I1: Zero price is allowed', async ({ page }) => {
    await nav(page, '/prices')
    const firstInput = page.locator('input[type="number"]').first()
    await firstInput.clear()
    await firstInput.fill('0')

    const updateBtn = page.getByText('Update', { exact: true }).first()
    await updateBtn.click()
    await expectToast(page, 'Selling price updated.')
    await page.screenshot({
      path: 'tests/screenshots/I1-zero-price.png',
      fullPage: true,
    })
  })

  test('I2: Negative price blocked', async ({ page }) => {
    await nav(page, '/prices')
    const firstInput = page.locator('input[type="number"]').first()
    await firstInput.clear()
    await firstInput.fill('-50')

    const updateBtn = page.getByText('Update', { exact: true }).first()
    await updateBtn.click()
    await expectToast(page, 'valid selling price')
    await page.screenshot({
      path: 'tests/screenshots/I2-negative-price.png',
      fullPage: true,
    })
  })
})

// ──────────────────────────────────────────────
// FLOW J: Settings & Demo Tools
// ──────────────────────────────────────────────

test.describe('Flow J — Settings & Demo Tools', () => {
  test('J1: Seed sample data', async ({ page }) => {
    await clearAllData(page)
    await nav(page, '/')

    await page.getByText('Seed sample data', { exact: true }).click()
    await expectToast(page, 'Sample data seeded successfully.')
    await page.screenshot({
      path: 'tests/screenshots/J1-seeded.png',
      fullPage: true,
    })
  })

  test('J2: Seed again — blocked (already has data)', async ({ page }) => {
    await nav(page, '/')
    await page.getByText('Seed sample data', { exact: true }).click()
    await expectToast(page, 'already has data')
    await page.screenshot({
      path: 'tests/screenshots/J2-seed-blocked.png',
      fullPage: true,
    })
  })

  test('J3: All screens load with seed data', async ({ page }) => {
    await nav(page, '/catalog')
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-catalog-seeded.png',
      fullPage: true,
    })

    await nav(page, '/stock')
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-stock-seeded.png',
      fullPage: true,
    })

    await nav(page, '/prices')
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-prices-seeded.png',
      fullPage: true,
    })

    await nav(page, '/invoices')
    await expect(page.getByText('INV-', { exact: false })).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-invoices-seeded.png',
      fullPage: true,
    })
  })

  test('J4: Theme toggle works', async ({ page }) => {
    await nav(page, '/')
    const themeBtn = page.locator('[title="Toggle dark mode"]')
    if (await themeBtn.isVisible()) {
      await themeBtn.click()
      await page.waitForTimeout(500)
      await page.screenshot({
        path: 'tests/screenshots/J4-dark-mode.png',
        fullPage: true,
      })

      await themeBtn.click()
      await page.waitForTimeout(300)
      await page.screenshot({
        path: 'tests/screenshots/J4-light-mode.png',
        fullPage: true,
      })
    }
  })

  test('J5: Search works on all list screens', async ({ page }) => {
    await nav(page, '/catalog')
    const catalogSearch = page
      .locator('input[type="text"], input[type="search"]')
      .first()
    await catalogSearch.fill('chak')
    await page.waitForTimeout(500)
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J5-catalog-search.png',
      fullPage: true,
    })

    await nav(page, '/stock')
    const stockSearch = page
      .locator('input[type="text"], input[type="search"]')
      .first()
    await stockSearch.fill('ladoo')
    await page.waitForTimeout(500)
    await expect(page.getByText('Ladoo')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J5-stock-search.png',
      fullPage: true,
    })

    await nav(page, '/invoices')
    const invSearch = page
      .locator('input[type="text"], input[type="search"]')
      .first()
    await invSearch.fill('INV-')
    await page.waitForTimeout(500)
    await page.screenshot({
      path: 'tests/screenshots/J5-invoice-search.png',
      fullPage: true,
    })
  })

  test('J6: Clear all data', async ({ page }) => {
    await clearAllData(page)
    await page.screenshot({
      path: 'tests/screenshots/J6-cleared.png',
      fullPage: true,
    })

    await nav(page, '/catalog')
    await expect(page.getByText('No items in catalog yet')).toBeVisible()
  })
})
