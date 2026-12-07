import { OrderRecord, StoreConfig } from '../types';

export function downloadOfficialOrderReceipt(
  order: OrderRecord,
  storeConfig: StoreConfig
): void {
  const canvas = document.createElement('canvas');
  const width = 920;
  const height = 1120;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, width, height);

  // Outer Card Container
  const cardX = 48;
  const cardY = 48;
  const cardW = width - 96;
  const cardH = height - 96;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.stroke();

  // Top Header Banner (#111318)
  ctx.fillStyle = '#111318';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, 175, [28, 28, 0, 0]);
  ctx.fill();

  // Brand Accent Pill
  ctx.fillStyle = '#FF4D1C';
  ctx.beginPath();
  ctx.roundRect(cardX + 44, cardY + 36, 235, 30, 15);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('OFFICIAL DIGITAL RECEIPT', cardX + 62, cardY + 56);

  // Brand Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px sans-serif';
  ctx.fillText(`${storeConfig.brandName} (টুলফিনিয়া)`, cardX + 44, cardY + 112);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 15px sans-serif';
  ctx.fillText(
    `Hotline & WhatsApp Support: ${storeConfig.supportPhoneDisplay}`,
    cardX + 44,
    cardY + 144
  );

  // Right Side Order ID & Status
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FF4D1C';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(order.orderId, cardX + cardW - 44, cardY + 95);

  ctx.fillStyle =
    order.status === 'Activated'
      ? '#34D399'
      : order.status === 'Processing'
      ? '#FBBF24'
      : '#FB923C';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`STATUS: ${order.status.toUpperCase()}`, cardX + cardW - 44, cardY + 128);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '13px monospace';
  ctx.fillText(order.createdAt, cardX + cardW - 44, cardY + 152);
  ctx.textAlign = 'left';

  // Section 1: Customer Registration Info
  let y = cardY + 230;
  ctx.fillStyle = '#FF4D1C';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('01. CUSTOMER & DELIVERY DETAILS', cardX + 44, y);

  y += 22;
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 44, y, cardW - 88, 155, 18);
  ctx.fill();
  ctx.stroke();

  const drawRow = (label: string, val: string, rowY: number, boldVal = false) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 15px sans-serif';
    ctx.fillText(label, cardX + 68, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = `${boldVal ? 'bold' : '600'} 15px monospace`;
    ctx.fillText(val, cardX + cardW - 68, rowY);
    ctx.textAlign = 'left';
  };

  drawRow(
    'Customer Name:',
    order.customerName || 'Verified Customer',
    y + 40,
    true
  );
  drawRow('Delivery Email (Gmail):', order.customerEmail, y + 82, true);
  drawRow('WhatsApp / Mobile:', order.customerPhone, y + 124, false);

  // Section 2: Product & Plan Details
  y += 205;
  ctx.fillStyle = '#FF4D1C';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('02. PURCHASED PRODUCT & PLAN', cardX + 44, y);

  y += 22;
  ctx.fillStyle = '#FFF8F5';
  ctx.strokeStyle = '#FFD8C7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 44, y, cardW - 88, 155, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px sans-serif';
  const truncatedTitle =
    order.productName.length > 52
      ? `${order.productName.slice(0, 52)}...`
      : order.productName;
  ctx.fillText(truncatedTitle, cardX + 68, y + 48);

  ctx.fillStyle = '#475569';
  ctx.font = '600 15px sans-serif';
  ctx.fillText(`Plan / Validity: ${order.validity}`, cardX + 68, y + 84);

  ctx.fillStyle = '#FF4D1C';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(`Total Paid: BDT ${order.amountBdt.toLocaleString()} TK`, cardX + 68, y + 130);

  // Section 3: Payment & TrxID Verification
  y += 205;
  ctx.fillStyle = '#FF4D1C';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('03. PAYMENT & TRXID VERIFICATION', cardX + 44, y);

  y += 22;
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX + 44, y, cardW - 88, 155, 18);
  ctx.fill();
  ctx.stroke();

  drawRow(
    'Payment Gateway:',
    `${order.paymentMethod.toUpperCase()} Personal (Send Money)`,
    y + 40,
    true
  );
  drawRow('Sender Wallet Number:', order.senderWalletNumber, y + 82, false);
  drawRow('Verified Transaction ID (TrxID):', order.trxId, y + 124, true);

  // Footer Stamp
  y += 205;
  ctx.fillStyle = '#ECFDF5';
  ctx.strokeStyle = '#A7F3D0';
  ctx.beginPath();
  ctx.roundRect(cardX + 44, y, cardW - 88, 95, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(
    '✓ Real-Time Cloud Verified Receipt — Toolfinia Official Guarantee',
    cardX + 68,
    y + 38
  );

  ctx.fillStyle = '#047857';
  ctx.font = '13px sans-serif';
  const noteSnippet = (
    order.activationNote ||
    'Keep this receipt for instant order tracking and warranty support.'
  ).slice(0, 88);
  ctx.fillText(noteSnippet, cardX + 68, y + 68);

  // Trigger Download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `Toolfinia-Receipt-${order.orderId}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
