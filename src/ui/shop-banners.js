// =========================================================================
// GENESIS ENGINE: Editorial SVG Banner System (buildShopItemBannerSVG)
// Shared across Bengkel Jaya, Warung Madura, Bakso, Gorengan, Kopdes, MBG
// & Stage 4 KosMart Decor. Zero translucent white center overlays.
// =========================================================================
function buildShopHeaderSVG(shopKey) {
  const k = String(shopKey || 'warung');
  if (k === 'bengkel') {
    return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="shBgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ECE5D8"/><stop offset="100%" stop-color="#D9CDBE"/></linearGradient></defs>
      <rect width="120" height="76" fill="url(#shBgB)"/>
      <path d="M0 54 H120 V76 H0 Z" fill="#C9BEB0"/>
      <path d="M12 24 L60 10 L108 24 V54 H12 Z" fill="#4D5559" stroke="#363C3F" stroke-width="2"/>
      <rect x="26" y="34" width="68" height="20" rx="2" fill="#E9E0D2"/>
      <rect x="14" y="21" width="92" height="6" rx="2" fill="#C97A2B"/>
      <path d="M48 48 L56 40 A7 7 0 0 1 66 39 L61 44 L64 47 L69 42 A7 7 0 0 1 60 52 Z" fill="#4D5559"/>
      <rect x="80" y="37" width="10" height="17" rx="1.5" fill="#C97A2B"/>
      <rect x="82" y="40" width="6" height="5" fill="#F6F2EA"/>
    </svg>`;
  }
  if (k === 'bakso') {
    return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="shBgK" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F2E8D8"/><stop offset="100%" stop-color="#E2D2BA"/></linearGradient></defs>
      <rect width="120" height="76" fill="url(#shBgK)"/>
      <path d="M0 56 H120 V76 H0 Z" fill="#CEB99D"/>
      <path d="M22 36 Q24 62 60 62 Q96 62 98 36 Z" fill="#F6F2EA" stroke="#8A5428" stroke-width="2.5"/>
      <ellipse cx="60" cy="36" rx="38" ry="11" fill="#C58B4B"/>
      <circle cx="46" cy="35" r="8" fill="#8E6A4C"/>
      <circle cx="62" cy="33" r="9" fill="#9A7252"/>
      <circle cx="75" cy="36" r="7" fill="#866245"/>
      <path d="M38 35 Q50 42 74 37" stroke="#E8C268" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="54" cy="30" r="2.2" fill="#4A7B47"/>
      <circle cx="68" cy="29" r="2" fill="#4A7B47"/>
      <path d="M48 19 Q44 12 50 7 M62 17 Q58 10 64 5 M74 20 Q70 13 76 8" stroke="#A68B6B" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (k === 'gorengan') {
    return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="shBgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F6ECD9"/><stop offset="100%" stop-color="#E6D5B4"/></linearGradient></defs>
      <rect width="120" height="76" fill="url(#shBgG)"/>
      <path d="M0 56 H120 V76 H0 Z" fill="#D5BE97"/>
      <ellipse cx="60" cy="52" rx="44" ry="12" fill="#8B633A"/>
      <ellipse cx="60" cy="50" rx="38" ry="9" fill="#A67A4B"/>
      <path d="M34 48 L48 26 L62 48 Z" fill="#D29233" stroke="#8F5E15" stroke-width="1.8"/>
      <ellipse cx="66" cy="43" rx="18" ry="11" fill="#C47E28" stroke="#7E4F15" stroke-width="1.8"/>
      <path d="M62 28 Q78 20 88 40 Q74 44 62 28 Z" fill="#DFAB46" stroke="#8F5E15" stroke-width="1.8"/>
      <path d="M36 48 Q26 42 29 33" stroke="#4D7B3F" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (k === 'kopdes') {
    return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="shBgKD" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F3ECE2"/><stop offset="100%" stop-color="#E2D3C6"/></linearGradient></defs>
      <rect width="120" height="76" fill="url(#shBgKD)"/>
      <path d="M0 56 H120 V76 H0 Z" fill="#CDBEAF"/>
      <rect x="16" y="25" width="88" height="33" rx="2.5" fill="#FAF6EF" stroke="#826D5D" stroke-width="2"/>
      <path d="M10 25 L20 12 H100 L110 25 Z" fill="#A83838"/>
      <rect x="16" y="25" width="88" height="4.5" fill="#FAF6EF"/>
      <rect x="24" y="37" width="24" height="21" rx="2" fill="#C9975B" stroke="#7C5630" stroke-width="1.5"/>
      <rect x="52" y="34" width="22" height="24" rx="2" fill="#3D7A57" stroke="#265038" stroke-width="1.5"/>
      <rect x="56" y="39" width="14" height="7" rx="1" fill="#FAF6EF"/>
      <rect x="80" y="36" width="16" height="22" rx="2" fill="#A83838"/>
      <path d="M89 40 L84 47 H88 L86 54 L92 46 H88 Z" fill="#F2D16B"/>
    </svg>`;
  }
  if (k === 'mbg') {
    return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="shBgMBG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EEF4EF"/><stop offset="100%" stop-color="#D5E3D8"/></linearGradient></defs>
      <rect width="120" height="76" fill="url(#shBgMBG)"/>
      <path d="M0 56 H120 V76 H0 Z" fill="#BDD0C2"/>
      <rect x="16" y="22" width="88" height="40" rx="7" fill="#8C9A96" stroke="#3D5950" stroke-width="2"/>
      <rect x="22" y="28" width="42" height="28" rx="4" fill="#FAF7F1"/>
      <ellipse cx="43" cy="42" rx="15" ry="10" fill="#F1ECE1" stroke="#D7CFC0" stroke-width="1.5"/>
      <rect x="69" y="28" width="29" height="13" rx="3" fill="#B86B2F"/>
      <rect x="69" y="44" width="14" height="12" rx="2.5" fill="#3D7A57"/>
      <rect x="85" y="44" width="13" height="12" rx="2.5" fill="#E4A945"/>
      <path d="M36 17 Q34 11 38 7 M50 17 Q48 11 52 7" stroke="#5D8A73" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  // Default: Warung Madura
  return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="shBgW" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F5E9DD"/><stop offset="100%" stop-color="#E5D3C0"/></linearGradient></defs>
    <rect width="120" height="76" fill="url(#shBgW)"/>
    <path d="M0 56 H120 V76 H0 Z" fill="#CEBDA9"/>
    <rect x="18" y="24" width="84" height="36" rx="3" fill="#FAF4EA" stroke="#8B6D52" stroke-width="2"/>
    <path d="M12 24 L24 12 H96 L108 24 Z" fill="#B95A3A"/>
    <rect x="26" y="34" width="38" height="16" rx="2" fill="#3D7A57"/>
    <rect x="30" y="37" width="8" height="10" rx="1" fill="#E8C268"/>
    <rect x="42" y="37" width="8" height="10" rx="1" fill="#E27A54"/>
    <rect x="54" y="37" width="6" height="10" rx="1" fill="#F2EDE2"/>
    <rect x="72" y="32" width="22" height="28" rx="1.5" fill="#7D5C43"/>
    <rect x="18" y="24" width="84" height="5" fill="#924328"/>
  </svg>`;
}

function _resolveStreetItemKey(shopKey, itemName) {
  const n = String(itemName || '').toLowerCase();
  if (shopKey === 'bengkel') {
    if (n.includes('full')) return 'bensin_full';
    if (n.includes('bensin')) return 'bensin_half';
    if (n.includes('angin') || n.includes('pelumas')) return 'cek_angin';
    return 'cvt';
  }
  if (shopKey === 'warung') {
    if (n.includes('mi instan')) return 'mi_instan';
    if (n.includes('kopi')) return 'kopi_sachet';
    if (n.includes('telur')) return 'telur';
    if (n.includes('susu')) return 'susu_uht';
    if (n.includes('nasi')) return 'nasi_bungkus';
    if (n.includes('es teh')) return 'es_teh_jumbo';
    if (n.includes('full')) return 'bensin_eceran_full';
    if (n.includes('bensin')) return 'bensin_eceran_half';
  }
  if (shopKey === 'bakso') {
    if (n.includes('mie ayam')) return 'mie_ayam_bakso';
    if (n.includes('bakso')) return 'bakso_urat';
    if (n.includes('es teh')) return 'es_teh';
  }
  if (shopKey === 'gorengan') {
    if (n.includes('kopi')) return 'kopi_panas';
    if (n.includes('bungkus') || n.includes('snack')) return 'gorengan_bungkus';
    if (n.includes('gorengan')) return 'gorengan_paket';
  }
  if (shopKey === 'kopdes') {
    if (n.includes('sembako')) return 'kopdes_sembako';
    if (n.includes('telur')) return 'kopdes_telur';
    if (n.includes('susu')) return 'kopdes_susu';
    if (n.includes('mi instan')) return 'kopdes_mie';
    if (n.includes('kopi')) return 'kopdes_kopi';
    if (n.includes('token') || n.includes('listrik')) return 'kopdes_token';
  }
  if (shopKey === 'mbg') {
    if (n.includes('ayam')) return 'mbg_nasi_ayam';
    if (n.includes('ikan')) return 'mbg_nasi_ikan';
    if (n.includes('buah')) return 'mbg_buah_susu';
    if (n.includes('air')) return 'mbg_air_mineral';
  }
  return shopKey + '_generic';
}

function _extractStatChip(itemDesc, fallback) {
  const d = String(itemDesc || '');
  const parts = d.split('·');
  if (parts.length > 1) return parts.slice(1).join('·').trim();
  const m = d.match(/([+-]\d+%?|\+\d+\s*km\/j|BBM\s*[-+]?\d+%)/i);
  if (m) return m[0];
  return fallback || 'Langsung Pakai';
}

function buildShopItemBannerSVG(itemKey, category) {
  const k = String(itemKey || '').toLowerCase();
  const uid = 'sib_' + k.replace(/[^a-z0-9]/g, '') + '_' + Math.floor(Math.random() * 1e5);
  let bgA = '#F4ECE1', bgB = '#E5DAC8', floor = '#D9CBB5', art = '';

  if (category === 'bengkel') {
    bgA = '#EFE8DE'; bgB = '#DCD2C3'; floor = '#C9BEAE';
  } else if (category === 'warung') {
    bgA = '#F5ECE2'; bgB = '#E6D6C5'; floor = '#D8C5B2';
  } else if (category === 'bakso') {
    bgA = '#F3E9DB'; bgB = '#E3D1B8'; floor = '#D3BEA2';
  } else if (category === 'gorengan') {
    bgA = '#F6EDD9'; bgB = '#E7D5B3'; floor = '#D7C19A';
  } else if (category === 'kopdes') {
    bgA = '#F3ECE2'; bgB = '#E4D6C8'; floor = '#D3C2B2';
  } else if (category === 'mbg') {
    bgA = '#EEF4EF'; bgB = '#D9E6DC'; floor = '#C5D6C9';
  } else if (category === 'decor') {
    bgA = '#F3EFE6'; bgB = '#E3DACB'; floor = '#D5CAB8';
  }

  if (k === 'bensin_half' || k === 'bensin_full') {
    const isFull = (k === 'bensin_full');
    const fillH = isFull ? 58 : 30;
    const fillY = 104 - fillH;
    art = `
      <rect x="76" y="34" width="66" height="78" rx="10" fill="#B84B32" stroke="#7A2D1C" stroke-width="2.5"/>
      <rect x="86" y="22" width="24" height="14" rx="4" fill="#4D5559"/>
      <rect x="116" y="24" width="16" height="10" rx="3" fill="#C97A2B"/>
      <rect x="87" y="46" width="44" height="58" rx="5" fill="#EDE4D6" stroke="#7A2D1C" stroke-width="1.5"/>
      <rect x="89" y="${fillY}" width="40" height="${fillH}" rx="3" fill="${isFull ? '#3D7A57' : '#C97A2B'}"/>
      <path d="M142 56 Q168 56 168 82 V102" stroke="#3E4447" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="160" y="96" width="16" height="16" rx="3" fill="#C97A2B" stroke="#854E16" stroke-width="1.5"/>
      <text x="109" y="80" text-anchor="middle" font-size="13" font-weight="800" fill="#FAF7F1" font-family="sans-serif">${isFull ? '100%' : '50%'}</text>`;
  } else if (k === 'cek_angin') {
    art = `
      <circle cx="96" cy="72" r="34" fill="#FAF7F1" stroke="#4D5559" stroke-width="4.5"/>
      <circle cx="96" cy="72" r="26" fill="none" stroke="#D8CFC0" stroke-width="2"/>
      <path d="M77 82 A22 22 0 1 1 115 82" fill="none" stroke="#C97A2B" stroke-width="4" stroke-linecap="round"/>
      <line x1="96" y1="72" x2="112" y2="57" stroke="#A83838" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="96" cy="72" r="4.5" fill="#4D5559"/>
      <rect x="144" y="54" width="32" height="58" rx="6" fill="#4D5559" stroke="#313639" stroke-width="2"/>
      <rect x="150" y="42" width="20" height="12" rx="3" fill="#C97A2B"/>
      <rect x="148" y="68" width="24" height="22" rx="2" fill="#E8C268"/>`;
  } else if (k === 'cvt') {
    art = `
      <path d="M62 76 A32 32 0 0 1 62 74 L158 58 A22 22 0 0 1 158 92 Z" fill="#3B4145" opacity="0.22"/>
      <path d="M76 44 L162 56 L162 94 L76 106 Z" fill="none" stroke="#363B3F" stroke-width="8" stroke-linejoin="round"/>
      <circle cx="76" cy="75" r="31" fill="#8D9397" stroke="#3E4447" stroke-width="2.5"/>
      <circle cx="76" cy="75" r="20" fill="#D8CFC0" stroke="#4D5559" stroke-width="2"/>
      <circle cx="76" cy="75" r="7" fill="#C97A2B"/>
      <circle cx="162" cy="75" r="21" fill="#C97A2B" stroke="#7E4B17" stroke-width="2.5"/>
      <circle cx="162" cy="75" r="9" fill="#4D5559"/>
      <circle cx="76" cy="59" r="3.5" fill="#4D5559"/><circle cx="90" cy="69" r="3.5" fill="#4D5559"/>
      <circle cx="85" cy="88" r="3.5" fill="#4D5559"/><circle cx="67" cy="88" r="3.5" fill="#4D5559"/>
      <circle cx="62" cy="69" r="3.5" fill="#4D5559"/>`;
  } else if (k === 'injeksi') {
    art = `
      <rect x="66" y="42" width="70" height="58" rx="14" fill="#4D5559" stroke="#303538" stroke-width="2.5"/>
      <rect x="78" y="32" width="22" height="12" rx="3" fill="#C97A2B"/>
      <rect x="82" y="54" width="38" height="34" rx="6" fill="#3D7A57"/>
      <path d="M101 60 Q110 72 101 80 Q92 72 101 60 Z" fill="#FAF7F1"/>
      <path d="M136 62 H158 V94" stroke="#8C6D46" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="148" y="88" width="20" height="22" rx="3" fill="#C97A2B" stroke="#7E4B17" stroke-width="2"/>
      <path d="M158 110 L150 124 M158 110 L158 126 M158 110 L166 124" stroke="#3D7A57" stroke-width="2.5" stroke-linecap="round"/>`;
  } else if (k === 'ban') {
    art = `
      <circle cx="120" cy="75" r="46" fill="#323538" stroke="#1E2022" stroke-width="2.5"/>
      <circle cx="120" cy="75" r="30" fill="#B5B9BC" stroke="#4D5559" stroke-width="2.5"/>
      <circle cx="120" cy="75" r="22" fill="#4D5559"/>
      <circle cx="120" cy="75" r="8" fill="#C97A2B"/>
      <path d="M120 53 V97 M98 75 H142 M104 59 L136 91 M136 59 L104 91" stroke="#C97A2B" stroke-width="3" stroke-linecap="round"/>
      <path d="M84 44 L92 50 M156 44 L148 50 M84 106 L92 100 M156 106 L148 100" stroke="#6E7276" stroke-width="3.5" stroke-linecap="round"/>`;
  } else if (k === 'knalpot') {
    art = `
      <path d="M42 98 Q78 98 92 78 L112 72" stroke="#6B7074" stroke-width="12" fill="none" stroke-linecap="round"/>
      <rect x="98" y="48" width="90" height="34" rx="11" transform="rotate(-12 143 65)" fill="#8B9297" stroke="#3B4145" stroke-width="2.5"/>
      <rect x="166" y="42" width="18" height="34" rx="5" transform="rotate(-12 175 59)" fill="#C97A2B" stroke="#7E4B17" stroke-width="2"/>
      <line x1="112" y1="60" x2="158" y2="50" stroke="#E4E7E9" stroke-width="3" stroke-linecap="round"/>
      <path d="M192 48 Q202 52 196 62 M201 44 Q214 51 206 66" stroke="#C97A2B" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'mi_instan') {
    art = `
      <rect x="66" y="34" width="108" height="82" rx="9" fill="#C9562E" stroke="#853216" stroke-width="2.5"/>
      <rect x="76" y="44" width="88" height="30" rx="5" fill="#FAF4E8"/>
      <path d="M88 64 Q100 52 112 64 T136 64 T152 62" stroke="#D98A2B" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="76" y="82" width="88" height="22" rx="4" fill="#E39D34"/>
      <rect x="86" y="89" width="44" height="8" rx="3" fill="#FAF4E8"/>`;
  } else if (k === 'kopi_sachet') {
    art = `
      <rect x="68" y="34" width="52" height="78" rx="7" fill="#4A2E1D" stroke="#2D1B10" stroke-width="2.5"/>
      <rect x="76" y="54" width="36" height="24" rx="4" fill="#D4B896"/>
      <circle cx="94" cy="66" r="7" fill="#4A2E1D"/>
      <path d="M132 68 H172 Q170 106 152 106 Q134 106 132 68 Z" fill="#FAF7F1" stroke="#6E4E37" stroke-width="2.5"/>
      <path d="M172 75 Q184 75 182 88 Q180 96 170 94" stroke="#6E4E37" stroke-width="3" fill="none"/>
      <ellipse cx="152" cy="68" rx="19" ry="5" fill="#5E3A24"/>
      <path d="M146 58 Q143 50 148 44 M157 57 Q154 49 159 43" stroke="#9B826B" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'telur') {
    art = `
      <rect x="52" y="76" width="136" height="34" rx="8" fill="#C9B395" stroke="#8E795E" stroke-width="2"/>
      <ellipse cx="84" cy="68" rx="22" ry="27" fill="#D69E6B" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="120" cy="63" rx="23" ry="29" fill="#DDA776" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="156" cy="68" rx="22" ry="27" fill="#C9905E" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="112" cy="54" rx="5" ry="9" fill="#F2D0AE" opacity="0.7"/>`;
  } else if (k === 'susu_uht') {
    art = `
      <path d="M84 42 L120 22 L156 42 Z" fill="#E3DDD2" stroke="#8E867A" stroke-width="2"/>
      <rect x="84" y="42" width="72" height="72" rx="6" fill="#FAF7F1" stroke="#8E867A" stroke-width="2.5"/>
      <rect x="84" y="64" width="72" height="30" fill="#3D7A57"/>
      <circle cx="120" cy="79" r="9" fill="#FAF7F1"/>
      <path d="M116 79 Q120 71 124 79 Z" fill="#3D7A57"/>`;
  } else if (k === 'nasi_bungkus') {
    art = `
      <path d="M44 96 L80 42 H160 L196 96 Q120 118 44 96 Z" fill="#C29C6E" stroke="#805E38" stroke-width="2.5"/>
      <ellipse cx="96" cy="78" rx="30" ry="20" fill="#FAF7F1" stroke="#DED6C8" stroke-width="1.5"/>
      <ellipse cx="142" cy="76" rx="24" ry="15" fill="#9A4E2E"/>
      <ellipse cx="134" cy="92" rx="18" ry="8" fill="#4A7B47"/>
      <circle cx="156" cy="92" r="7" fill="#B83B28"/>`;
  } else if (k === 'es_teh_jumbo' || k === 'es_teh') {
    const isJumbo = (k === 'es_teh_jumbo');
    const w = isJumbo ? 64 : 52;
    const x = 120 - w / 2;
    art = `
      <line x1="128" y1="20" x2="112" y2="86" stroke="#B95A3A" stroke-width="5" stroke-linecap="round"/>
      <path d="M${x} 42 H${x+w} L${x+w-8} 114 H${x+8} Z" fill="#FAF7F1" stroke="#7A5636" stroke-width="2.5"/>
      <path d="M${x+3} 52 H${x+w-3} L${x+w-8} 112 H${x+8} Z" fill="#B86B24"/>
      <rect x="${x+12}" y="58" width="16" height="14" rx="3" transform="rotate(-12 ${x+20} 65)" fill="#EFE3CE" opacity="0.85"/>
      <rect x="${x+w-28}" y="68" width="15" height="13" rx="3" transform="rotate(14 ${x+w-20} 74)" fill="#EFE3CE" opacity="0.85"/>
      ${isJumbo ? '<text x="120" y="102" text-anchor="middle" font-size="11" font-weight="800" fill="#FAF7F1" font-family="sans-serif">JUMBO</text>' : ''}`;
  } else if (k === 'bensin_eceran_half' || k === 'bensin_eceran_full') {
    const isFull = (k === 'bensin_eceran_full');
    const fh = isFull ? 50 : 28;
    art = `
      <rect x="106" y="22" width="28" height="12" rx="3" fill="#B95A3A"/>
      <path d="M98 34 H142 L152 54 V108 Q152 114 144 114 H96 Q88 114 88 108 V54 Z" fill="#E8ECEA" stroke="#6E7872" stroke-width="2.5"/>
      <rect x="92" y="${110 - fh}" width="56" height="${fh}" rx="4" fill="${isFull ? '#3D7A57' : '#C97A2B'}"/>
      <text x="120" y="${110 - fh/2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#FAF7F1" font-family="sans-serif">${isFull ? 'FULL' : '+50%'}</text>`;
  } else if (k === 'bakso_urat') {
    art = `
      <path d="M56 64 Q60 112 120 112 Q180 112 184 64 Z" fill="#FAF7F1" stroke="#8A5428" stroke-width="3"/>
      <ellipse cx="120" cy="64" rx="64" ry="18" fill="#C48745"/>
      <circle cx="96" cy="62" r="14" fill="#8C684C" stroke="#5E442F" stroke-width="2"/>
      <circle cx="124" cy="59" r="16" fill="#9A7252" stroke="#5E442F" stroke-width="2"/>
      <circle cx="148" cy="64" r="12" fill="#846144" stroke="#5E442F" stroke-width="2"/>
      <path d="M84 69 Q116 78 156 68" stroke="#EBC467" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="108" cy="53" r="3" fill="#4A7B47"/><circle cx="136" cy="54" r="2.8" fill="#4A7B47"/>
      <path d="M100 36 Q95 25 103 18 M120 33 Q115 22 123 15 M140 37 Q135 26 143 19" stroke="#A68C6E" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'mie_ayam_bakso') {
    art = `
      <line x1="150" y1="24" x2="108" y2="74" stroke="#6E4B2B" stroke-width="4" stroke-linecap="round"/>
      <line x1="164" y1="28" x2="118" y2="76" stroke="#8B633A" stroke-width="4" stroke-linecap="round"/>
      <path d="M56 66 Q60 112 120 112 Q180 112 184 66 Z" fill="#FAF7F1" stroke="#4A7B47" stroke-width="3"/>
      <ellipse cx="120" cy="66" rx="64" ry="18" fill="#E8C268"/>
      <path d="M74 66 Q94 56 114 66 T154 66" stroke="#C7922E" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="94" cy="62" rx="18" ry="10" fill="#8A4B24"/>
      <circle cx="144" cy="62" r="11" fill="#8C684C" stroke="#5E442F" stroke-width="2"/>
      <ellipse cx="120" cy="56" rx="14" ry="6" fill="#4A7B47"/>`;
  } else if (k === 'gorengan_paket') {
    art = `
      <ellipse cx="120" cy="94" rx="76" ry="20" fill="#8A5E35"/>
      <ellipse cx="120" cy="91" rx="66" ry="15" fill="#AC7E4A"/>
      <path d="M70 86 L96 42 L120 86 Z" fill="#D59535" stroke="#8F5E15" stroke-width="2.2"/>
      <ellipse cx="132" cy="78" rx="30" ry="18" fill="#C47E28" stroke="#7E4F15" stroke-width="2.2"/>
      <path d="M126 50 Q158 34 176 74 Q148 82 126 50 Z" fill="#E0AD46" stroke="#8F5E15" stroke-width="2.2"/>
      <path d="M74 88 Q58 76 62 60" stroke="#4A7B47" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'kopi_panas') {
    art = `
      <ellipse cx="120" cy="106" rx="48" ry="10" fill="#DCD2C2" stroke="#8C7B68" stroke-width="2"/>
      <rect x="86" y="48" width="68" height="58" rx="8" fill="#FAF7F1" stroke="#6E4B2B" stroke-width="2.5"/>
      <rect x="90" y="64" width="60" height="38" rx="4" fill="#3B2417"/>
      <path d="M154 58 Q174 58 172 78 Q170 92 154 90" stroke="#6E4B2B" stroke-width="4" fill="none"/>
      <path d="M104 38 Q98 28 106 20 M120 35 Q114 25 122 17 M136 39 Q130 29 138 21" stroke="#A68C6E" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'gorengan_bungkus') {
    art = `
      <path d="M72 46 L94 34 L146 34 L168 46 L158 112 H82 Z" fill="#C79C66" stroke="#855E34" stroke-width="2.5"/>
      <path d="M84 46 L120 62 L156 46" stroke="#9B7244" stroke-width="2.5" fill="none"/>
      <ellipse cx="120" cy="84" rx="26" ry="14" fill="#DFAA44" stroke="#8F5E15" stroke-width="2"/>
      <path d="M148 54 Q164 42 162 28" stroke="#4A7B47" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'rak_buku_dinding') {
    art = `
      <rect x="52" y="88" width="136" height="12" rx="3" fill="#A67645" stroke="#6E4B2B" stroke-width="2"/>
      <rect x="68" y="100" width="8" height="20" fill="#4D5559"/><rect x="164" y="100" width="8" height="20" fill="#4D5559"/>
      <rect x="66" y="42" width="18" height="46" rx="2" fill="#4C7566"/>
      <rect x="86" y="50" width="16" height="38" rx="2" fill="#B95A3A"/>
      <rect x="104" y="38" width="20" height="50" rx="2" fill="#D4B483"/>
      <path d="M142 88 Q134 66 146 56 H162 Q174 66 166 88 Z" fill="#EFE7DA" stroke="#B7A994" stroke-width="2"/>
      <path d="M154 56 Q152 38 164 28" stroke="#4A7B47" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="146" cy="40" rx="9" ry="4" transform="rotate(-25 146 40)" fill="#5E8859"/>
      <ellipse cx="164" cy="36" rx="8" ry="4" transform="rotate(20 164 36)" fill="#5E8859"/>`;
  } else if (k === 'diffuser_meja') {
    art = `
      <path d="M116 48 Q106 32 118 18 M126 46 Q136 32 126 20" stroke="#7A9A8E" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/>
      <rect x="86" y="102" width="68" height="10" rx="4" fill="#9E7348"/>
      <path d="M92 102 Q88 70 102 54 H138 Q152 70 148 102 Z" fill="#EFE8DC" stroke="#BFB29D" stroke-width="2.2"/>
      <rect x="100" y="92" width="40" height="4" rx="2" fill="#D49542"/>
      <rect x="106" y="45" width="28" height="10" rx="4" fill="#4E786D"/>`;
  } else if (k === 'kopdes_sembako') {
    art = `
      <rect x="52" y="54" width="136" height="62" rx="6" fill="#C49A6C" stroke="#7C5630" stroke-width="2.5"/>
      <rect x="52" y="72" width="136" height="11" fill="#A83838"/>
      <rect x="52" y="83" width="136" height="7" fill="#FAF6EF"/>
      <rect x="66" y="28" width="38" height="32" rx="4" fill="#C9562E" stroke="#853216" stroke-width="2"/>
      <rect x="72" y="36" width="26" height="10" rx="2" fill="#FAF4E8"/>
      <rect x="112" y="22" width="28" height="38" rx="4" fill="#FAF7F1" stroke="#7C7468" stroke-width="2"/>
      <rect x="112" y="34" width="28" height="14" fill="#3D7A57"/>
      <ellipse cx="154" cy="46" rx="11" ry="14" fill="#DDA776" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="169" cy="48" rx="10" ry="13" fill="#D09460" stroke="#9C6A3D" stroke-width="2"/>
      <rect x="92" y="96" width="56" height="12" rx="3" fill="#FAF6EF"/>
      <text x="120" y="105" text-anchor="middle" font-size="8.5" font-weight="800" fill="#822828" font-family="sans-serif">HEMAT</text>`;
  } else if (k === 'kopdes_telur') {
    art = `
      <rect x="44" y="76" width="152" height="36" rx="8" fill="#C9B395" stroke="#8C7456" stroke-width="2.2"/>
      <ellipse cx="70" cy="64" rx="18" ry="23" fill="#D69E6B" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="102" cy="60" rx="19" ry="25" fill="#DDA776" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="136" cy="60" rx="19" ry="25" fill="#D39964" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="168" cy="64" rx="18" ry="23" fill="#C9905E" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="86" cy="72" rx="16" ry="20" fill="#E1AC7B" stroke="#9C6A3D" stroke-width="2"/>
      <ellipse cx="152" cy="72" rx="16" ry="20" fill="#D69D6A" stroke="#9C6A3D" stroke-width="2"/>
      <rect x="96" y="88" width="48" height="14" rx="4" fill="#A83838"/>
      <text x="120" y="98" text-anchor="middle" font-size="9" font-weight="800" fill="#FAF6EF" font-family="sans-serif">6 BUTIR</text>`;
  } else if (k === 'kopdes_susu') {
    art = `
      <rect x="52" y="42" width="42" height="72" rx="5" fill="#FAF7F1" stroke="#7E766B" stroke-width="2"/>
      <path d="M52 42 L73 28 L94 42 Z" fill="#E2DCD1" stroke="#7E766B" stroke-width="1.8"/>
      <rect x="52" y="62" width="42" height="28" fill="#3D7A57"/>
      <rect x="99" y="34" width="42" height="80" rx="5" fill="#FAF7F1" stroke="#7E766B" stroke-width="2.2"/>
      <path d="M99 34 L120 19 L141 34 Z" fill="#E2DCD1" stroke="#7E766B" stroke-width="1.8"/>
      <rect x="99" y="56" width="42" height="32" fill="#2F6A4A"/>
      <text x="120" y="76" text-anchor="middle" font-size="9" font-weight="800" fill="#FAF7F1" font-family="sans-serif">UHT</text>
      <rect x="146" y="42" width="42" height="72" rx="5" fill="#FAF7F1" stroke="#7E766B" stroke-width="2"/>
      <path d="M146 42 L167 28 L188 42 Z" fill="#E2DCD1" stroke="#7E766B" stroke-width="1.8"/>
      <rect x="146" y="62" width="42" height="28" fill="#3D7A57"/>`;
  } else if (k === 'kopdes_mie') {
    art = `
      <rect x="58" y="32" width="124" height="82" rx="8" fill="#B94B2A" stroke="#7D2D16" stroke-width="2.5"/>
      <rect x="68" y="42" width="104" height="30" rx="4" fill="#FAF4E8"/>
      <path d="M78 62 Q94 49 110 62 T142 62 T162 59" stroke="#D98A2B" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="68" y="80" width="104" height="24" rx="4" fill="#E3A136"/>
      <rect x="88" y="24" width="64" height="16" rx="4" fill="#A83838"/>
      <text x="120" y="35" text-anchor="middle" font-size="9" font-weight="800" fill="#FAF6EF" font-family="sans-serif">ISI 5 PAK</text>
      <text x="120" y="96" text-anchor="middle" font-size="10" font-weight="800" fill="#5E2712" font-family="sans-serif">GROSIR</text>`;
  } else if (k === 'kopdes_kopi') {
    art = `
      <rect x="52" y="34" width="46" height="78" rx="6" fill="#4A2E1D" stroke="#2D1B10" stroke-width="2"/>
      <rect x="60" y="54" width="30" height="22" rx="3" fill="#D4B896"/>
      <rect x="86" y="40" width="46" height="72" rx="6" fill="#5C3924" stroke="#2D1B10" stroke-width="2.2"/>
      <rect x="94" y="60" width="30" height="22" rx="3" fill="#E0C5A2"/>
      <circle cx="109" cy="71" r="6" fill="#4A2E1D"/>
      <path d="M144 68 H184 Q182 108 164 108 Q146 108 144 68 Z" fill="#FAF7F1" stroke="#6E4E37" stroke-width="2.4"/>
      <path d="M184 76 Q195 76 193 90 Q191 98 182 96" stroke="#6E4E37" stroke-width="3" fill="none"/>
      <ellipse cx="164" cy="68" rx="19" ry="5" fill="#4E301E"/>
      <text x="109" y="101" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FAF4E8" font-family="sans-serif">4x BUBUK</text>`;
  } else if (k === 'kopdes_token') {
    art = `
      <rect x="62" y="28" width="116" height="90" rx="10" fill="#4D5559" stroke="#2E3437" stroke-width="2.5"/>
      <rect x="74" y="40" width="92" height="32" rx="4" fill="#CBE0CF" stroke="#3D6B56" stroke-width="2"/>
      <text x="120" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#1F4A37" font-family="monospace">+25 kWh</text>
      <path d="M126 80 L109 98 H120 L114 114 L132 95 H121 Z" fill="#F2C94C" stroke="#8F6B12" stroke-width="1.5"/>
      <rect x="76" y="84" width="22" height="9" rx="2" fill="#A83838"/>
      <rect x="142" y="84" width="22" height="9" rx="2" fill="#3D7A57"/>
      <rect x="76" y="99" width="22" height="9" rx="2" fill="#D8CFC0"/>
      <rect x="142" y="99" width="22" height="9" rx="2" fill="#D8CFC0"/>`;
  } else if (k === 'mbg_nasi_ayam') {
    art = `
      <rect x="44" y="34" width="152" height="80" rx="11" fill="#8C9A96" stroke="#3D5950" stroke-width="2.5"/>
      <rect x="54" y="44" width="70" height="60" rx="7" fill="#FAF7F1"/>
      <ellipse cx="89" cy="74" rx="25" ry="18" fill="#F2EDE2" stroke="#D8D0C0" stroke-width="1.5"/>
      <rect x="132" y="44" width="54" height="28" rx="6" fill="#C47434"/>
      <ellipse cx="159" cy="58" rx="17" ry="9" fill="#9E521F"/>
      <rect x="132" y="77" width="26" height="27" rx="5" fill="#3D7A57"/>
      <circle cx="145" cy="90" r="6" fill="#5D9A6B"/>
      <rect x="162" y="77" width="24" height="27" rx="5" fill="#E3A53B"/>
      <circle cx="174" cy="90" r="5" fill="#B84B32"/>`;
  } else if (k === 'mbg_nasi_ikan') {
    art = `
      <rect x="44" y="34" width="152" height="80" rx="11" fill="#8C9A96" stroke="#3D5950" stroke-width="2.5"/>
      <rect x="54" y="44" width="66" height="60" rx="7" fill="#FAF7F1"/>
      <ellipse cx="87" cy="74" rx="23" ry="17" fill="#F2EDE2" stroke="#D8D0C0" stroke-width="1.5"/>
      <rect x="128" y="44" width="58" height="28" rx="6" fill="#6F8996"/>
      <path d="M136 58 Q154 46 174 58 Q154 70 136 58 Z" fill="#C9D6DD" stroke="#3D5663" stroke-width="1.8"/>
      <path d="M174 58 L182 52 V64 Z" fill="#A7BAC4"/>
      <rect x="128" y="77" width="28" height="27" rx="5" fill="#D9A85B"/>
      <rect x="133" y="82" width="18" height="17" rx="3" fill="#F0D294"/>
      <rect x="160" y="77" width="26" height="27" rx="5" fill="#3D7A57"/>`;
  } else if (k === 'mbg_buah_susu') {
    art = `
      <path d="M62 42 L84 26 L106 42 Z" fill="#E3DDD2" stroke="#6E7872" stroke-width="2"/>
      <rect x="62" y="42" width="44" height="72" rx="5" fill="#FAF7F1" stroke="#6E7872" stroke-width="2.2"/>
      <rect x="62" y="64" width="44" height="28" fill="#2E7D5B"/>
      <text x="84" y="82" text-anchor="middle" font-size="9" font-weight="800" fill="#FAF7F1" font-family="sans-serif">SUSU</text>
      <path d="M116 98 Q134 114 164 88 Q150 96 130 92 Q122 88 116 98 Z" fill="#E5B93A" stroke="#9C7817" stroke-width="2"/>
      <circle cx="164" cy="86" r="20" fill="#D87E2A" stroke="#8F4C14" stroke-width="2"/>
      <circle cx="136" cy="70" r="18" fill="#B84336" stroke="#7A241B" stroke-width="2"/>
      <path d="M136 52 Q138 44 144 42" stroke="#4D7B3F" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (k === 'mbg_air_mineral') {
    art = `
      <rect x="108" y="20" width="24" height="12" rx="3" fill="#2E7D5B"/>
      <path d="M100 32 H140 L148 52 V108 Q148 116 140 116 H100 Q92 116 92 108 V52 Z" fill="#D7ECE8" stroke="#4E837A" stroke-width="2.5"/>
      <rect x="95" y="64" width="50" height="28" fill="#2E7D5B"/>
      <text x="120" y="81" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FAF7F1" font-family="sans-serif">MINERAL</text>
      <ellipse cx="106" cy="52" rx="4" ry="8" fill="#F2FBF9" opacity="0.8"/>
      <circle cx="164" cy="54" r="5" fill="#7FB8B0" opacity="0.7"/>
      <circle cx="176" cy="74" r="3.5" fill="#7FB8B0" opacity="0.65"/>
      <circle cx="76" cy="68" r="4" fill="#7FB8B0" opacity="0.65"/>`;
  } else {
    art = `
      <rect x="78" y="44" width="84" height="64" rx="12" fill="#C97A2B" opacity="0.85"/>
      <rect x="92" y="58" width="56" height="36" rx="6" fill="#FAF7F1"/>`;
  }

  return `<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${k}">
    <defs><linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/></linearGradient></defs>
    <rect width="240" height="150" fill="url(#${uid})"/>
    <path d="M0 108 H240 V150 H0 Z" fill="${floor}" opacity="0.55"/>
    ${art}
  </svg>`;
}


export {
  buildShopHeaderSVG,
  _resolveStreetItemKey,
  _extractStatChip,
  buildShopItemBannerSVG
};
