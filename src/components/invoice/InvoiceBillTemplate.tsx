import { forwardRef } from 'react'

import type { Invoice, InvoiceLine } from '@/types/models'

interface InvoiceBillTemplateProps {
  invoice: Invoice
  lines: Array<InvoiceLine & { itemName: string }>
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const border = '1.5px solid #222'

const th: React.CSSProperties = {
  border,
  padding: '5px 6px',
  fontSize: '11px',
  fontWeight: 800,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
}

const td: React.CSSProperties = {
  border,
  padding: '4px 6px',
  fontSize: '11px',
}

export const InvoiceBillTemplate = forwardRef<
  HTMLDivElement,
  InvoiceBillTemplateProps
>(function InvoiceBillTemplate({ invoice, lines }, ref) {
  const deliveryCharge = invoice.deliveryCharge ?? 0

  return (
    <div
      ref={ref}
      style={{
        width: '480px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        backgroundColor: '#ffffff',
        color: '#111',
        padding: '14px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          border: '3px solid #111',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px 12px 6px',
            borderBottom: '2px solid #111',
          }}
        >
          <div
            style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '1px' }}
          >
            BILL / CASH MEMO
          </div>
          <div style={{ fontSize: '11px', fontWeight: 600 }}>
            Mob.: 9757482326
          </div>
        </div>

        {/* Shop name + address */}
        <div
          style={{
            textAlign: 'center',
            padding: '10px 12px 8px',
            borderBottom: '2px solid #111',
          }}
        >
          <div
            style={{
              fontSize: '26px',
              fontWeight: 900,
              letterSpacing: '2px',
              lineHeight: 1.1,
            }}
          >
            RUCHKAR GRUH UDYOG
          </div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              marginTop: '4px',
            }}
          >
            Ujwala Dhagale
          </div>
          <div
            style={{
              fontSize: '10px',
              color: '#333',
              marginTop: '3px',
              lineHeight: 1.5,
            }}
          >
            A/401, Shivneri, Rajendra Nagar, Borivali (E), Mumbai - 400066
          </div>
        </div>

        {/* Bill info */}
        <div style={{ padding: '8px 12px', borderBottom: border }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              marginBottom: '4px',
            }}
          >
            <div>
              <span style={{ fontWeight: 700 }}>Bill No.: </span>
              <span
                style={{
                  borderBottom: '1px dotted #666',
                  paddingBottom: '1px',
                }}
              >
                {invoice.invoiceNumber}
              </span>
            </div>
            <div>
              <span style={{ fontWeight: 700 }}>Date: </span>
              <span
                style={{
                  borderBottom: '1px dotted #666',
                  paddingBottom: '1px',
                }}
              >
                {formatDate(invoice.date)}
              </span>
            </div>
          </div>
          <div style={{ fontSize: '12px' }}>
            <span style={{ fontWeight: 700 }}>To: </span>
            <span
              style={{ borderBottom: '1px dotted #666', paddingBottom: '1px' }}
            >
              {invoice.customerName}
              {invoice.customerPhone ? ` (${invoice.customerPhone})` : ''}
            </span>
          </div>
          {invoice.specialRequest ? (
            <div
              style={{
                fontSize: '10px',
                color: '#555',
                fontStyle: 'italic',
                marginTop: '3px',
              }}
            >
              Note: {invoice.specialRequest}
            </div>
          ) : null}
        </div>

        {/* Items table */}
        <div style={{ padding: '0 11px' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginTop: '-1px',
            }}
          >
            <thead>
              <tr>
                <th style={{ ...th, width: '8%', textAlign: 'center' }}>
                  S.No.
                </th>
                <th style={{ ...th, textAlign: 'left' }}>Particulars</th>
                <th style={{ ...th, width: '10%', textAlign: 'center' }}>
                  Qty
                </th>
                <th style={{ ...th, width: '18%', textAlign: 'right' }}>
                  Rate
                </th>
                <th style={{ ...th, width: '22%', textAlign: 'right' }}>
                  Amount (Rs.)
                </th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, i) => {
                const weight = line.weightLabel ? ` (${line.weightLabel})` : ''
                return (
                  <tr key={line.id}>
                    <td style={{ ...td, textAlign: 'center', color: '#555' }}>
                      {i + 1}
                    </td>
                    <td style={td}>
                      {line.itemName}
                      {weight}
                    </td>
                    <td style={{ ...td, textAlign: 'center' }}>
                      {line.quantity}
                    </td>
                    <td style={{ ...td, textAlign: 'right', color: '#444' }}>
                      {formatCurrency(line.unitPrice)}
                    </td>
                    <td style={{ ...td, textAlign: 'right', fontWeight: 600 }}>
                      {formatCurrency(line.subtotal)}
                    </td>
                  </tr>
                )
              })}
              {deliveryCharge > 0 ? (
                <tr>
                  <td style={{ ...td, textAlign: 'center' }} />
                  <td
                    colSpan={3}
                    style={{ ...td, textAlign: 'right', fontWeight: 700 }}
                  >
                    Delivery Charges
                  </td>
                  <td style={{ ...td, textAlign: 'right', fontWeight: 700 }}>
                    {formatCurrency(deliveryCharge)}
                  </td>
                </tr>
              ) : null}
              <tr>
                <td
                  colSpan={4}
                  style={{
                    ...td,
                    textAlign: 'right',
                    fontWeight: 900,
                    fontSize: '13px',
                  }}
                >
                  TOTAL
                </td>
                <td
                  style={{
                    ...td,
                    textAlign: 'right',
                    fontWeight: 900,
                    fontSize: '13px',
                  }}
                >
                  {formatCurrency(invoice.totalAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Total amount line */}
        <div
          style={{
            padding: '6px 12px',
            borderTop: '2px solid #111',
            fontSize: '12px',
            fontWeight: 800,
          }}
        >
          TOTAL AMOUNT: {formatCurrency(invoice.totalAmount)}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            padding: '10px 12px 12px',
            borderTop: border,
            fontSize: '11px',
          }}
        >
          <div style={{ color: '#444' }}>
            Payment:{' '}
            <span style={{ fontWeight: 700 }}>{invoice.paymentMethod}</span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, fontSize: '11px' }}>
              For Ruchkar Gruh Udyog
            </div>
            <div
              style={{
                color: '#555',
                fontSize: '10px',
                fontStyle: 'italic',
                marginTop: '2px',
              }}
            >
              Authorised Signatory
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
