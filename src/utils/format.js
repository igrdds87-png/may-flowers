export function formatBRL(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function sanitizePhone(raw) {
  return String(raw || '').replace(/\D/g, '');
}

export function buildWhatsAppUrl({ phone, items, customer, total, fee = null }) {
  const cleanPhone = sanitizePhone(phone) || '559684378422';
  const lines = [
    '*Olá, May Flowers!* Gostaria de finalizar meu pedido:',
    '',
    '*Itens do Pedido:*',
  ];

  items.forEach((item, index) => {
    const addonsText =
      item.addons && item.addons.length > 0
        ? ` (+ ${item.addons.map((a) => `${a.name} ${formatBRL(a.price)}`).join(', ')})`
        : '';
    const itemTotal =
      (item.price + (item.addons || []).reduce((sum, a) => sum + a.price, 0)) *
      item.quantity;
    lines.push(
      `${index + 1}. ${item.quantity}x ${item.name}${addonsText} — a partir de ${formatBRL(itemTotal)}`
    );
    // O catálogo tem nomes repetidos; o link da foto mostra à May qual é o modelo.
    if (item.image && !item.image.startsWith('data:') && typeof window !== 'undefined') {
      lines.push(`   Foto: ${new URL(item.image, window.location.origin + '/').href}`);
    }
  });

  lines.push('');
  lines.push(fee === null ? '*Entrega:* a combinar' : `*Entrega:* ${formatBRL(fee)}`);
  lines.push(`*Total a partir de:* ${formatBRL(total)}`);
  lines.push('_Qual tamanho vocês têm disponível?_');
  lines.push('');
  lines.push('*Dados para Entrega:*');
  lines.push(`• Cliente: ${customer.name.trim()}`);
  lines.push(`• Bairro (Macapá/região): ${customer.neighborhood.trim()}`);
  lines.push(`• Endereço: ${customer.address.trim()}`);
  if (customer.mapUrl) lines.push(`• Localização: ${customer.mapUrl}`);
  if (customer.date) {
    const [y, m, d] = customer.date.split('-');
    lines.push(`• Data desejada: ${d && m && y ? `${d}/${m}/${y}` : customer.date}`);
  }
  if (customer.cardMessage && customer.cardMessage.trim()) {
    lines.push(`• Recado do cartão: "${customer.cardMessage.trim()}"`);
  }

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}
