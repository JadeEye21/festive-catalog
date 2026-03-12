# PBI-BL-04 Local PR — WhatsApp Invoice Sharing

## Summary

- Indian "Bill / Cash Memo" template rendered as styled HTML, converted to JPG via html-to-image
- Two entry points: Share button on invoice detail + checkbox on new sale screen
- Web Share API for native sharing (WhatsApp, etc.); download fallback
- Dexie v8 migration fixes totalAmount on all existing invoices
- Template: shop header (RUCHKAR GRUH UDYOG, Ujwala Dhagale, address), bordered table, delivery row, total, "For Ruchkar Gruh Udyog / Authorised Signatory" footer

## Files Changed

| File                                             | Change                                                  |
| ------------------------------------------------ | ------------------------------------------------------- |
| `src/components/invoice/InvoiceBillTemplate.tsx` | New — Indian bill template component                    |
| `src/lib/invoiceImage.ts`                        | New — toJpeg generation + share/download util           |
| `src/screens/InvoiceDetailScreen.tsx`            | Wired up Share button with image generation             |
| `src/screens/SaleScreen.tsx`                     | Added "Generate bill for sharing" checkbox + auto-share |
| `src/db/database.ts`                             | Dexie v8 migration to recalculate old invoice totals    |
| `package.json`                                   | Added html-to-image dependency                          |

## Test Plan

- [x] Share button on invoice detail generates JPG
- [x] Bill template shows correct Indian cash memo layout
- [x] Shop name above address
- [x] Bordered table with S.No., Particulars, Qty, Rate, Amount
- [x] Delivery charge row when applicable
- [x] Total amount correct (items + delivery)
- [x] Old invoice totals fixed by v8 migration
- [x] New sale checkbox auto-shares after creation
- [x] Web Share API opens native share sheet
- [x] Download fallback works on unsupported browsers
- [x] File named INV-YYYY-NNN.jpg

## UAT Verdict

`PASSED`
