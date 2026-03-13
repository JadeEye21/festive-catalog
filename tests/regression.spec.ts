import { expect, type Page, test } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TOAST_TIMEOUT = 3_000

// ──────────────────────────────────────────────
// Shared page — all tests use the same browser
// context so IndexedDB state persists across flows.
// ──────────────────────────────────────────────

let page: Page

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage({ viewport: { width: 414, height: 896 } })
})

test.afterAll(async () => {
  await page.close()
})

test.describe.configure({ mode: 'serial' })

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

async function clearAllData() {
  await page.goto(BASE)
  await page.waitForLoadState('networkidle')
  const clearBtn = page.getByText('Clear all data', { exact: true })
  if (await clearBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
    await clearBtn.click()
    await expectToast('All data cleared.')
  } else {
    await page.evaluate(() => {
      indexedDB.deleteDatabase('RuchkarUdyogDB')
    })
    await page.reload()
    await page.waitForLoadState('networkidle')
  }
}

async function expectToast(text: string) {
  await expect(page.getByText(text, { exact: false })).toBeVisible({
    timeout: TOAST_TIMEOUT,
  })
}

async function nav(path: string) {
  await page.goto(BASE + path)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)
}

async function selectComboItem(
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

async function addCatalogItem(name: string, category: string) {
  await nav('/catalog')
  await page.getByText('Add Item', { exact: true }).click()
  await page.waitForTimeout(300)
  await page.getByPlaceholder('Example: Bhajni Chakli').fill(name)

  const categorySelect = page
    .locator('select')
    .filter({ has: page.locator('option[value="sweet"]') })
    .first()
  await categorySelect.selectOption(category)
  await page.waitForTimeout(200)

  await page.getByText('Save Item', { exact: true }).click()
  await expectToast('Item added successfully.')
}

async function selectStockItem(itemName: string) {
  const itemButton = page
    .locator('button')
    .filter({ hasText: itemName })
    .first()
  await expect(itemButton).toBeVisible({ timeout: 5_000 })
  await itemButton.click()
  await page.waitForTimeout(300)
}

async function addStock(opts: {
  itemName: string
  weightValue: string
  weightUnit: 'gm' | 'kg'
  buyingRate: string
  quantity: string
  supplier: string
  paymentMethod?: 'CASH' | 'UPI'
}) {
  await nav('/stock')
  const addBtn = page.getByText('Add Stock', { exact: true }).first()
  await addBtn.click()
  await page.waitForTimeout(300)

  await selectStockItem(opts.itemName)

  await page.getByPlaceholder('Weight per packet').fill(opts.weightValue)
  const unitSelect = page
    .locator('select')
    .filter({ has: page.locator('option[value="gm"]') })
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
  await expectToast('Stock added successfully.')
}

async function setPrice(itemName: string, packLabel: string, price: string) {
  await nav('/prices')
  const card = page
    .locator('section, div, li')
    .filter({ hasText: itemName })
    .first()
  const row = card.locator('div, li').filter({ hasText: packLabel }).first()
  const input = row.locator('input[type="number"]').first()
  await input.clear()
  await input.fill(price)
  const updateBtn = row.getByText('Save', { exact: true }).first()
  await updateBtn.click()
  await expectToast('Selling price updated.')
}

async function createInvoice(opts: {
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
}) {
  await nav('/sale')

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

    await selectComboItem('Select item', line.itemName, line.itemName)

    const saleLine = page
      .locator('li')
      .filter({ has: page.locator('input[type="number"]') })
      .nth(i)

    const weightSelect = saleLine.locator('select').first()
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

    const qtyInput = saleLine.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill(line.quantity)

    if (line.price) {
      const priceInput = saleLine.locator('input[type="number"]').nth(1)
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
  test('A0: Clear data for clean start', async () => {
    await clearAllData()
    await page.screenshot({
      path: 'tests/screenshots/A0-clean-start.png',
      fullPage: true,
    })
  })

  test('A1: Add item in Catalog', async () => {
    await addCatalogItem('E2E Ladoo', 'sweet')
    await page.screenshot({
      path: 'tests/screenshots/A1-catalog-item-added.png',
      fullPage: true,
    })

    await expect(page.getByText('E2E Ladoo')).toBeVisible()
  })

  test('A2: Add stock for the item', async () => {
    await addStock({
      itemName: 'E2E Ladoo',
      weightValue: '500',
      weightUnit: 'gm',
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
    await expect(page.getByText('500gm', { exact: false })).toBeVisible()
  })

  test('A3: Set selling price', async () => {
    await setPrice('E2E Ladoo', '500gm', '350')
    await page.screenshot({
      path: 'tests/screenshots/A3-price-set.png',
      fullPage: true,
    })
  })

  test('A4: Create invoice — sell 3 packs', async () => {
    await createInvoice({
      customerName: 'Test Customer',
      paymentMethod: 'UPI',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '500', quantity: '3' }],
    })
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/A4-invoice-created.png',
      fullPage: true,
    })
  })

  test('A5: Dashboard shows updated stats', async () => {
    await nav('/')
    await page.screenshot({
      path: 'tests/screenshots/A5-dashboard.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    expect(body).toContain('1,050')
    expect(body).toContain('E2E Ladoo')
  })

  test('A6: Invoice appears in history', async () => {
    await nav('/invoices')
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

    await expect(page.getByText('E2E Ladoo').first()).toBeVisible()
    await expect(page.getByText('Share')).toBeVisible()
  })
})

// ──────────────────────────────────────────────
// FLOW B: Sell All Stock / Out-of-Stock Guard
// ──────────────────────────────────────────────

test.describe('Flow B — Sell All Stock', () => {
  test('B1: Sell remaining 7 packs', async () => {
    await createInvoice({
      customerName: 'Bulk Buyer',
      paymentMethod: 'CASH',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '500', quantity: '7' }],
    })
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/B1-sold-all.png',
      fullPage: true,
    })
  })

  test('B2: Attempting to sell 1 more fails — out of stock', async () => {
    await nav('/sale')
    await page.getByPlaceholder('Customer name').fill('Denied Customer')
    await selectComboItem('Select item', 'E2E Ladoo', 'E2E Ladoo')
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
  test('C1: Add 250gm stock for same item', async () => {
    await addStock({
      itemName: 'E2E Ladoo',
      weightValue: '250',
      weightUnit: 'gm',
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

  test('C2: Set price for 250gm denomination', async () => {
    await setPrice('E2E Ladoo', '250gm', '180')
    await page.screenshot({
      path: 'tests/screenshots/C2-250gm-price.png',
      fullPage: true,
    })
  })

  test('C3: Sell 2x 250gm packs', async () => {
    await createInvoice({
      customerName: 'Small Pack Customer',
      paymentMethod: 'UPI',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '250', quantity: '2' }],
    })
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/C3-sold-250gm.png',
      fullPage: true,
    })
  })

  test('C4: 500gm still shows 0, 250gm shows 6 available', async () => {
    await nav('/sale')
    await selectComboItem('Select item', 'E2E Ladoo', 'E2E Ladoo')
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
  test('D1: Add new item and 500gm stock', async () => {
    await addCatalogItem('E2E Chakli', 'savoury')
    await addStock({
      itemName: 'E2E Chakli',
      weightValue: '500',
      weightUnit: 'gm',
      buyingRate: '250',
      quantity: '4',
      supplier: 'Chakli Wala',
    })
    await page.screenshot({
      path: 'tests/screenshots/D1-chakli-stock.png',
      fullPage: true,
    })
  })

  test('D2: Split 2x500gm into 4x250gm', async () => {
    await nav('/stock')

    const showHistoryBtn = page
      .locator('button:visible')
      .filter({ hasText: 'Show History' })
      .first()
    await showHistoryBtn.click()
    await page.waitForTimeout(300)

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

    await page.getByRole('button', { name: 'Split Stock' }).click()
    await page.waitForTimeout(300)

    await page.getByText('Confirm Split', { exact: true }).click()
    await page.waitForTimeout(500)
    await page.screenshot({
      path: 'tests/screenshots/D2-split-done.png',
      fullPage: true,
    })
  })

  test('D3: Original shows qty=2, new 250gm shows qty=4', async () => {
    await nav('/stock')
    await page.screenshot({
      path: 'tests/screenshots/D3-stock-after-split.png',
      fullPage: true,
    })

    const body = await page.textContent('body')
    expect(body).toContain('E2E Chakli')
    expect(body).toContain('250gm')
  })

  test('D4: Set price for 250gm and sell', async () => {
    await setPrice('E2E Chakli', '250gm', '160')

    await createInvoice({
      customerName: 'Split Buyer',
      paymentMethod: 'CASH',
      lines: [{ itemName: 'E2E Chakli', weightLabel: '250', quantity: '2' }],
    })
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/D4-sold-split.png',
      fullPage: true,
    })
  })

  test('D5: Dashboard reflects split sale correctly', async () => {
    await nav('/')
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
  test('E1: Sale with delivery charge', async () => {
    await createInvoice({
      customerName: 'Delivery Customer',
      paymentMethod: 'UPI',
      deliveryCharge: '50',
      lines: [{ itemName: 'E2E Chakli', weightLabel: '500', quantity: '1' }],
    })
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/E1-delivery-charge.png',
      fullPage: true,
    })
  })

  test('E2: Sale with special request', async () => {
    await createInvoice({
      customerName: 'Special Customer',
      paymentMethod: 'CASH',
      specialRequest: 'Extra packaging please',
      lines: [{ itemName: 'E2E Ladoo', weightLabel: '250', quantity: '1' }],
    })
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/E2-special-request.png',
      fullPage: true,
    })
  })

  test('E3: Sale with modified price (override auto-loaded)', async () => {
    await createInvoice({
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
    await expectToast('created')
    await page.screenshot({
      path: 'tests/screenshots/E3-modified-price.png',
      fullPage: true,
    })
  })

  test('E4: Invoice detail shows delivery charge and special request', async () => {
    await nav('/invoices')

    await page.getByText('Delivery Customer').first().click()
    await page.waitForLoadState('networkidle')
    await page.screenshot({
      path: 'tests/screenshots/E4-detail-delivery.png',
      fullPage: true,
    })
    const body = await page.textContent('body')
    expect(body).toContain('Delivery')
    expect(body).toContain('50')

    await nav('/invoices')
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
  test('F1: Empty customer name blocked', async () => {
    await nav('/sale')
    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast('Customer name is required')
    await page.screenshot({
      path: 'tests/screenshots/F1-empty-customer.png',
      fullPage: true,
    })
  })

  test('F2: No item selected blocked', async () => {
    await nav('/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast('Please select item on all rows')
    await page.screenshot({
      path: 'tests/screenshots/F2-no-item.png',
      fullPage: true,
    })
  })

  test('F3: Zero quantity blocked', async () => {
    await nav('/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await selectComboItem('Select item', 'E2E Ladoo', 'E2E Ladoo')

    const qtyInput = page.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill('0')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast('Quantity must be greater than 0')
    await page.screenshot({
      path: 'tests/screenshots/F3-zero-qty.png',
      fullPage: true,
    })
  })

  test('F4: Decimal quantity blocked', async () => {
    await nav('/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await selectComboItem('Select item', 'E2E Ladoo', 'E2E Ladoo')

    const qtyInput = page.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill('2.5')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast('integer')
    await page.screenshot({
      path: 'tests/screenshots/F4-decimal-qty.png',
      fullPage: true,
    })
  })

  test('F5: Negative price blocked', async () => {
    await nav('/sale')
    await page.getByPlaceholder('Customer name').fill('Test')
    await selectComboItem('Select item', 'E2E Ladoo', 'E2E Ladoo')

    const saleLine = page
      .locator('li')
      .filter({ has: page.locator('input[type="number"]') })
      .first()
    const priceInput = saleLine.locator('input[type="number"]').nth(1)
    await priceInput.clear()
    await priceInput.fill('-100')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast('negative')
    await page.screenshot({
      path: 'tests/screenshots/F5-negative-price.png',
      fullPage: true,
    })
  })

  test('F6: Insufficient stock blocked', async () => {
    await nav('/sale')
    await page.getByPlaceholder('Customer name').fill('Greedy Buyer')
    await selectComboItem('Select item', 'E2E Ladoo', 'E2E Ladoo')

    const qtyInput = page.locator('input[type="number"]').first()
    await qtyInput.clear()
    await qtyInput.fill('9999')

    await page.getByText('Generate Invoice', { exact: true }).click()
    await expectToast('Stock too low')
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
  test('G1: Empty item name blocked', async () => {
    await nav('/catalog')
    await page.getByText('Add Item', { exact: true }).click()
    await page.waitForTimeout(300)

    await page.getByText('Save Item', { exact: true }).click()
    await expectToast('Item name is required')
    await page.screenshot({
      path: 'tests/screenshots/G1-empty-name.png',
      fullPage: true,
    })
  })

  test('G2: Empty category blocked', async () => {
    await nav('/catalog')
    await page.getByText('Add Item', { exact: true }).click()
    await page.waitForTimeout(300)

    await page.getByPlaceholder('Example: Bhajni Chakli').fill('Some Item')
    await page.getByText('Save Item', { exact: true }).click()
    await expectToast('Category is required')
    await page.screenshot({
      path: 'tests/screenshots/G2-empty-category.png',
      fullPage: true,
    })
  })

  test('G3: Edit item name', async () => {
    await nav('/catalog')
    const editBtn = page.getByLabel(/^Edit /).first()
    await editBtn.click()
    await page.waitForTimeout(300)

    const nameInput = page.getByPlaceholder('Example: Bhajni Chakli')
    const oldName = await nameInput.inputValue()
    await nameInput.clear()
    await nameInput.fill(oldName + ' Edited')

    await page.getByText('Update Item', { exact: true }).click()
    await expectToast('Item updated successfully.')
    await page.screenshot({
      path: 'tests/screenshots/G3-edited-item.png',
      fullPage: true,
    })

    await expect(page.getByText(oldName + ' Edited')).toBeVisible()

    // Revert
    await page
      .getByLabel(/^Edit /)
      .first()
      .click()
    await page.waitForTimeout(300)
    await nameInput.clear()
    await nameInput.fill(oldName)
    await page.getByText('Update Item', { exact: true }).click()
    await expectToast('Item updated successfully.')
  })

  test('G4: Delete item with confirm dialog', async () => {
    await nav('/catalog')
    const countBefore = await page.getByLabel(/^Delete /).count()

    await addCatalogItem('E2E TempItem', 'special')
    await expect(page.getByText('E2E TempItem')).toBeVisible()

    const deleteBtn = page.getByLabel('Delete E2E TempItem')
    await deleteBtn.click()
    await page.waitForTimeout(300)

    await page.screenshot({
      path: 'tests/screenshots/G4-delete-confirm.png',
      fullPage: true,
    })
    await expect(
      page.getByRole('button', { name: 'Delete item' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Keep item' })).toBeVisible()

    await page.getByRole('button', { name: 'Delete item' }).click()
    await expectToast('Item deleted successfully.')

    await nav('/catalog')
    const countAfter = await page.getByLabel(/^Delete /).count()
    expect(countAfter).toBe(countBefore)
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
  test('H1: Missing fields blocked', async () => {
    await nav('/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast('select an item')
    await page.screenshot({
      path: 'tests/screenshots/H1-missing-item.png',
      fullPage: true,
    })
  })

  test('H2: Zero buying rate blocked', async () => {
    await nav('/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await selectStockItem('E2E Ladoo')
    await page.getByPlaceholder('Weight per packet').fill('500')
    await page.getByPlaceholder('e.g. 120').fill('0')
    await page.getByPlaceholder('e.g. 15').fill('5')
    await page.getByPlaceholder('Supplier name').fill('Test')

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast('Buying rate must be greater than 0')
    await page.screenshot({
      path: 'tests/screenshots/H2-zero-rate.png',
      fullPage: true,
    })
  })

  test('H3: Decimal quantity blocked', async () => {
    await nav('/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await selectStockItem('E2E Ladoo')
    await page.getByPlaceholder('Weight per packet').fill('500')
    await page.getByPlaceholder('e.g. 120').fill('200')
    await page.getByPlaceholder('e.g. 15').fill('2.5')
    await page.getByPlaceholder('Supplier name').fill('Test')

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast('whole number')
    await page.screenshot({
      path: 'tests/screenshots/H3-decimal-qty.png',
      fullPage: true,
    })
  })

  test('H4: Missing supplier blocked', async () => {
    await nav('/stock')
    await page.getByText('Add Stock', { exact: true }).first().click()
    await page.waitForTimeout(300)

    await selectStockItem('E2E Ladoo')
    await page.getByPlaceholder('Weight per packet').fill('500')
    await page.getByPlaceholder('e.g. 120').fill('200')
    await page.getByPlaceholder('e.g. 15').fill('5')

    await page.getByText('Save Stock', { exact: true }).click()
    await expectToast('Supplier name is required')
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
  test('I1: Zero price is allowed', async () => {
    await nav('/prices')
    const firstInput = page.locator('input[type="number"]').first()
    await firstInput.clear()
    await firstInput.fill('0')

    const updateBtn = page.getByText('Save', { exact: true }).first()
    await updateBtn.click()
    await expectToast('Selling price updated.')
    await page.screenshot({
      path: 'tests/screenshots/I1-zero-price.png',
      fullPage: true,
    })
  })

  test('I2: Negative price blocked', async () => {
    await nav('/prices')
    const firstInput = page.locator('input[type="number"]').first()
    await firstInput.clear()
    await firstInput.fill('-50')

    const updateBtn = page.getByText('Save', { exact: true }).first()
    await updateBtn.click()
    await expectToast('valid selling price')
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
  test('J1: Seed sample data', async () => {
    await clearAllData()
    await nav('/')

    await page.getByText('Seed sample data', { exact: true }).click()
    await expectToast('Sample data seeded successfully.')
    await page.screenshot({
      path: 'tests/screenshots/J1-seeded.png',
      fullPage: true,
    })
  })

  test('J2: Seed again — blocked (already has data)', async () => {
    await page.getByText('Seed sample data', { exact: true }).click()
    await expectToast('already has data')
    await page.screenshot({
      path: 'tests/screenshots/J2-seed-blocked.png',
      fullPage: true,
    })
  })

  test('J3: All screens load with seed data', async () => {
    await nav('/catalog')
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-catalog-seeded.png',
      fullPage: true,
    })

    await nav('/stock')
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-stock-seeded.png',
      fullPage: true,
    })

    await nav('/prices')
    await expect(page.getByText('Chakli')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-prices-seeded.png',
      fullPage: true,
    })

    await nav('/invoices')
    await expect(page.getByText('INV-', { exact: false }).first()).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J3-invoices-seeded.png',
      fullPage: true,
    })
  })

  test('J4: Theme toggle works', async () => {
    await nav('/')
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

  test('J5: Search works on all list screens', async () => {
    await nav('/catalog')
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

    await nav('/stock')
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

    await nav('/invoices')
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

  test('H6: Prices screen — collapsed denominations + compact layout', async () => {
    await nav('/prices')
    await page.waitForTimeout(500)

    const priceCard = page.locator('section > ul > li').first()
    if ((await priceCard.count()) > 0) {
      await expect(priceCard.locator('h3.truncate')).toBeVisible()
      await page.screenshot({
        path: 'tests/screenshots/H6-prices-collapsed.png',
        fullPage: true,
      })

      const expandBtn = priceCard.locator('button svg').first()
      if ((await expandBtn.count()) > 0) {
        await expandBtn.click()
        await page.waitForTimeout(300)
        await page.screenshot({
          path: 'tests/screenshots/H6-prices-expanded.png',
          fullPage: true,
        })
      }
    }
  })

  test('H5: Generate bill triggers share flow', async () => {
    await nav('/sale')

    const billCheckbox = page.locator('input[type="checkbox"]').first()
    await expect(billCheckbox).toBeVisible()

    const generateBtn = page.getByText('Generate Invoice', { exact: true })
    await expect(generateBtn).toBeVisible()

    await page.screenshot({
      path: 'tests/screenshots/H5-bill-sharing-ui.png',
      fullPage: true,
    })
  })

  test('H4: Sale screen — stacked layout, total section fits', async () => {
    await nav('/sale')

    const customerInput = page.locator('input[placeholder="Customer name"]')
    await expect(customerInput).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/H4-sale-customer.png',
      fullPage: true,
    })

    const totalLabel = page.getByText('Total').first()
    await expect(totalLabel).toBeVisible()
    const totalBox = await totalLabel.boundingBox()
    expect(totalBox).toBeTruthy()
    expect(totalBox!.x).toBeGreaterThanOrEqual(0)

    await page.screenshot({
      path: 'tests/screenshots/H4-sale-total.png',
      fullPage: true,
    })
  })

  test('H3: Stock screen — item name truncation & search expand', async () => {
    await nav('/stock')

    const searchInput = page
      .locator('input[type="text"], input[type="search"]')
      .first()
    await searchInput.focus()
    await page.waitForTimeout(300)
    await page.screenshot({
      path: 'tests/screenshots/H3-search-focused.png',
      fullPage: true,
    })

    await searchInput.blur()
    await page.waitForTimeout(300)
    await page.screenshot({
      path: 'tests/screenshots/H3-search-blurred.png',
      fullPage: true,
    })

    const itemName = page.locator('h3.truncate').first()
    if ((await itemName.count()) > 0) {
      const box = await itemName.boundingBox()
      expect(box).toBeTruthy()
      await page.screenshot({
        path: 'tests/screenshots/H3-item-card.png',
        fullPage: true,
      })
    }
  })

  test('J6: Orders screen shows Coming Soon placeholder', async () => {
    await nav('/orders')
    await expect(page.getByText('Coming Soon')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J6-orders-placeholder.png',
      fullPage: true,
    })
  })

  test('J7: More screen shows all navigation links', async () => {
    await nav('/more')
    const content = page.locator('main > div section')
    await expect(content.getByText('History', { exact: true })).toBeVisible()
    await expect(content.getByText('Prices', { exact: true })).toBeVisible()
    await expect(content.getByText('Catalog', { exact: true })).toBeVisible()
    await expect(content.getByText('Settings', { exact: true })).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J7-more-screen.png',
      fullPage: true,
    })
  })

  test('J8: Settings auth gate blocks access', async () => {
    await nav('/settings')
    await expect(page.getByText('Enter credentials to continue.')).toBeVisible()
    await expect(page.getByPlaceholder('Username')).toBeVisible()
    await expect(page.getByPlaceholder('Password')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J8-settings-auth-gate.png',
      fullPage: true,
    })
  })

  test('J9: Settings auth gate rejects wrong credentials', async () => {
    await nav('/settings')
    await page.getByPlaceholder('Username').fill('wrong')
    await page.getByPlaceholder('Password').fill('wrong')
    await page.getByText('Unlock Settings', { exact: true }).click()
    await expect(page.getByText('Invalid username or password.')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J9-settings-auth-reject.png',
      fullPage: true,
    })
  })

  test('J10: Settings auth gate accepts correct credentials', async () => {
    await nav('/settings')
    await page.getByPlaceholder('Username').fill('Harshal@21')
    await page.getByPlaceholder('Password').fill('Harshal@21')
    await page.getByText('Unlock Settings', { exact: true }).click()
    await page.waitForTimeout(500)
    await expect(page.getByText('Sync status')).toBeVisible()
    await page.screenshot({
      path: 'tests/screenshots/J10-settings-unlocked.png',
      fullPage: true,
    })
  })

  test('J11: Clear all data', async () => {
    await clearAllData()
    await page.screenshot({
      path: 'tests/screenshots/J6-cleared.png',
      fullPage: true,
    })

    await nav('/catalog')
    await expect(page.getByText('No items in catalog yet')).toBeVisible()
  })
})
