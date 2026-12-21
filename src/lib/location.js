// Localização do cliente: GPS do aparelho + nome do bairro pelo OpenStreetMap.
const plain = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export async function locate(zones) {
  const position = await new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('sem gps'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000 });
  });
  const { latitude, longitude } = position.coords;
  const mapUrl = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=pt-BR&lat=${latitude}&lon=${longitude}`
    );
    const { address = {} } = await res.json();
    const names = [address.suburb, address.neighbourhood, address.quarter, address.city_district].filter(Boolean);
    const zone = zones.find((z) => names.some((n) => plain(n) === plain(z.name)));
    return { mapUrl, zone: zone?.name || '', road: address.road || '' };
  } catch {
    return { mapUrl, zone: '', road: '' };
  }
}
