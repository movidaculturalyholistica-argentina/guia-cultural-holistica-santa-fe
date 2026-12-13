
const API_URL = 'https://gestion.movidaculturalyholistica.com.ar/api/professionals/public';
const APPLICATION_URL = 'https://aqllfnpvtlvjefknrzjf.supabase.co/functions/v1/registrar-inscripcion-guia';
const TURNSTILE_SITE_KEY = '0x4AAAAAAGtt2QglDxObEP1i';
const COMMERCIAL_APPLICATION_URL = 'https://gestion.movidaculturalyholistica.com.ar/api/professionals/guia/commercial';

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const search = document.querySelector('#search');
const area = document.querySelector('#area');
const localidad = document.querySelector('#localidad');
const directory = document.querySelector('#directory');
const count = document.querySelector('.directory-count');

let professionals = [];

menuButton?.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(opened));
  menuButton.textContent = opened ? '×' : '☰';
});

document.querySelector('#year').textContent = new Date().getFullYear();

const style = document.createElement('style');
style.textContent = `
.commercial-price-panel,.commercial-payment-details {
  grid-column:1/-1;
  padding:16px 18px;
  border:1px solid #d6cbb9;
  background:#f7f4ec;
  color:#263e32;
  line-height:1.55;
}
.commercial-price-panel p,.commercial-payment-details p { margin:8px 0 0; }
.commercial-payment-details img { display:block; max-width:240px; max-height:240px; object-fit:contain; margin:14px 0; }
.commercial-payment-details a { display:inline-block; margin-top:12px; color:#263e32; font-weight:700; text-decoration:underline; }
#commercial-form [type="submit"]:disabled { opacity:.55; cursor:not-allowed; }
.directory-grid {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:20px;
  margin-top:20px;
}
.professional-card {
  background:#fffdf8;
  border:1px solid #e6dfd2;
  padding:25px;
  min-width:0;
}
.professional-card.is-featured {
  grid-column:span 2;
  background:#f3f5ed;
  border:1px solid #b9c7ad;
  padding:32px;
}
.professional-top {
  display:flex;
  justify-content:space-between;
  gap:10px;
  flex-wrap:wrap;
  margin-bottom:15px;
}
.professional-plan {
  color:#526b50;
  font-size:9px;
  font-weight:700;
  letter-spacing:1.5px;
}
.is-featured .professional-plan { color:#c66f50; }
.professional-type {
  font-size:9px;
  color:#72776c;
  text-transform:uppercase;
}
.professional-card h3 {
  font:700 23px Manrope,sans-serif;
  color:#263e32;
  margin:0 0 5px;
}
.professional-location {
  font-size:11px;
  color:#72776c;
  margin-bottom:13px;
}
.professional-area {
  font-size:10px;
  color:#c66f50;
  font-weight:700;
  margin-bottom:12px;
}
.professional-disciplines {
  font-size:12px;
  color:#526b50;
  margin-bottom:12px;
}
.professional-description {
  font-size:12px;
  color:#646c60;
  margin:12px 0;
}
.professional-details {
  font-size:11px;
  color:#72776c;
  margin:10px 0;
}
.professional-links {
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  margin-top:18px;
}
.professional-links a {
  display:inline-block;
  padding:9px 13px;
  border:1px solid #526b50;
  color:#526b50;
  font-size:10px;
  font-weight:700;
}
.professional-links a:hover {
  background:#526b50;
  color:white;
}
@media(max-width:620px) {
  .directory-grid {grid-template-columns:1fr}
  .professional-card.is-featured {
    grid-column:span 1;
    padding:24px;
  }
  .professional-card {padding:22px}
}
`;
document.head.appendChild(style);

function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function addText(parent, tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value || '';
  parent.appendChild(element);
  return element;
}

function safeLink(value) {
  if (!value) return null;

  try {
    const url = new URL(
      value.startsWith('http') ? value : `https://${value}`
    );

    if (!['https:', 'http:'].includes(url.protocol)) return null;
    return url.href;
  } catch {
    return null;
  }
}

function addLink(container, label, value) {
  const url = safeLink(value);
  if (!url) return;

  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  container.appendChild(link);
}

function createCard(person) {
  const featured = person.plan === 'featured';

  const card = document.createElement('article');
  card.className = `professional-card${featured ? ' is-featured' : ''}`;

  const top = document.createElement('div');
  top.className = 'professional-top';
  addText(top, 'span', 'professional-plan',
    featured ? '✳ PRESENCIA DESTACADA' : 'PRESENCIA BÁSICA');
  addText(top, 'span', 'professional-type',
    person.profile_type === 'space' ? 'Espacio' : 'Profesional');
  card.appendChild(top);

  addText(card, 'h3', '', person.public_name);

  const place = [person.locality, person.province || 'Santa Fe']
    .filter(Boolean).join(' · ');
  addText(card, 'div', 'professional-location', place);

  const areas = {
    cultural: 'Cultural',
    holistica: 'Holística',
    ambas: 'Cultural y Holística'
  };

  addText(card, 'div', 'professional-area',
    areas[normalize(person.area)] || person.area);

  const disciplines = Array.isArray(person.disciplines)
    ? person.disciplines.join(' · ')
    : '';

  if (disciplines) {
    addText(card, 'div', 'professional-disciplines', disciplines);
  }

  if (featured) {
    if (person.presentation) {
      addText(card, 'p', 'professional-description',
        person.presentation);
    }

    if (person.training) {
      addText(card, 'p', 'professional-details',
        `Formación: ${person.training}`);
    }

    if (person.experience) {
      addText(card, 'p', 'professional-details',
        `Experiencia: ${person.experience}`);
    }

    const links = document.createElement('div');
    links.className = 'professional-links';

    addLink(links, 'Sitio web ↗', person.website);
    addLink(links, 'Instagram ↗', person.instagram);
    addLink(links, 'Facebook ↗', person.facebook);

    if (links.children.length) card.appendChild(links);
  }

  return card;
}

function updateLocalities() {
  const selected = localidad.value;

  const places = [...new Set(
    professionals.map(p => p.locality).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b, 'es'));

  localidad.replaceChildren();

  const all = document.createElement('option');
  all.value = '';
  all.textContent = 'Toda Santa Fe';
  localidad.appendChild(all);

  places.forEach(place => {
    const option = document.createElement('option');
    option.value = place;
    option.textContent = place;
    localidad.appendChild(option);
  });

  localidad.value = places.includes(selected) ? selected : '';
}

function renderDirectory() {
  const term = normalize(search.value);
  const selectedArea = normalize(area.value);
  const selectedPlace = localidad.value;

  const filtered = professionals.filter(person => {
    const personArea = normalize(person.area);

    const matchesArea =
      !selectedArea ||
      personArea === selectedArea ||
      personArea === 'ambas';

    const matchesPlace =
      !selectedPlace || person.locality === selectedPlace;

    const searchable = normalize([
      person.public_name,
      person.locality,
      person.province,
      person.area,
      ...(person.disciplines || [])
    ].join(' '));

    return matchesArea && matchesPlace && searchable.includes(term);
  });

  count.textContent = `${filtered.length} perfiles encontrados`;

  if (!filtered.length) {
    directory.className = 'empty-state';
    directory.replaceChildren();

    addText(directory, 'div', 'empty-icon', '✳');
    addText(directory, 'h3', '',
      professionals.length
        ? 'No encontramos resultados con esos filtros.'
        : 'Estamos preparando este espacio para vos.');
    addText(directory, 'p', '',
      professionals.length
        ? 'Probá con otra disciplina o localidad.'
        : 'Muy pronto vas a poder explorar los perfiles aprobados de Santa Fe.');

    const link = document.createElement('a');
    link.href = '#sumate';
    link.className = 'text-link';
    link.textContent = 'Sumá tu propuesta →';
    directory.appendChild(link);
    return;
  }

  directory.className = 'directory-grid';
  directory.replaceChildren();

  filtered.forEach(person => {
    directory.appendChild(createCard(person));
  });
}

async function loadProfessionals() {
  directory.className = 'empty-state';
  directory.textContent = 'Cargando profesionales y espacios...';

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const data = await response.json();
    professionals = Array.isArray(data.professionals)
      ? data.professionals
      : [];

    updateLocalities();
    renderDirectory();

  } catch (error) {
    console.error('Error al cargar la Guía:', error);

    directory.className = 'empty-state';
    directory.replaceChildren();
    addText(directory, 'div', 'empty-icon', '✳');
    addText(directory, 'h3', '',
      'No pudimos cargar la Guía en este momento.');
    addText(directory, 'p', '',
      'Por favor, intentá nuevamente más tarde.');
  }
}

document.querySelector('#searchBtn')
  ?.addEventListener('click', renderDirectory);

search?.addEventListener('keydown', event => {
  if (event.key === 'Enter') renderDirectory();
});

area?.addEventListener('change', renderDirectory);
localidad?.addEventListener('change', renderDirectory);

loadProfessionals();


// Formulario de inscripción conectado con Movida Gestión.
const signupModal = document.querySelector('#formulario-inscripcion');
const signupForm = document.querySelector('#signup-form');
const signupPlan = document.querySelector('#signup-plan');
const signupStatus = document.querySelector('#signup-status');
const closeSignup = () => {
  signupModal?.classList.remove('is-open');
  signupModal?.setAttribute('aria-hidden','true');
  document.body.classList.remove('signup-open');
};
const commercialModal = document.querySelector('#formulario-comercial');
const commercialPlan = document.querySelector('#commercial-plan');
const commercialBillingWrap = document.querySelector('#commercial-billing-wrap');
const commercialVideoWrap = document.querySelector('#commercial-video-wrap');
const commercialImagesWrap = document.querySelector('#commercial-images-wrap');
const commercialImagesHelp = document.querySelector('#commercial-images-help');
const commercialImagesInput = document.querySelector('#commercial-form input[name="images"]');
const commercialBilling = document.querySelector('#commercial-billing');
const commercialPaymentSelect = document.querySelector('#commercial-form [name="payment_method"]');
const commercialPaymentDetails = document.querySelector('#commercial-payment-details');
const commercialPrice = document.querySelector('#commercial-price');
const commercialProofInput = document.querySelector('#commercial-form [name="payment_proof"]');
const commercialSubmit = document.querySelector('#commercial-form [type="submit"]');

// Configuración de cobros exclusiva de la ruta comercial de la Guía.
// Se habilita cada medio únicamente cuando se cargan sus datos reales.
const COMMERCIAL_PAYMENT_CONFIG = {
  bank_transfer: { label: 'Transferencia bancaria', enabled: false, holder: '', alias: '', cbu: '', instructions: '' },
  mercado_pago_qr: { label: 'QR de Mercado Pago', enabled: false, qr_image: '', instructions: '' },
  mercado_pago_card: { label: 'Tarjeta mediante Mercado Pago', enabled: false, payment_url: '', instructions: '' },
  modo: { label: 'MODO', enabled: false, payment_url: '', qr_image: '', instructions: '' }
};

const commercialPriceFor = () => {
  const plan = commercialPlan?.value || '';
  const billing = commercialBilling?.value || 'monthly';
  if (plan === 'featured_monthly') return billing === 'annual' ? '$200.000 por 12 meses' : '$20.000 por mes';
  if (plan === 'video_once') return '$50.000 · pago único';
  if (plan === 'featured_video_combo') return '$65.000 el primer mes; luego $20.000 por mes';
  return 'Elegí una modalidad para ver el importe.';
};

function refreshCommercialPaymentOptions() {
  if (!commercialPaymentSelect) return;
  const selected = commercialPaymentSelect.value;
  commercialPaymentSelect.replaceChildren(new Option('Seleccioná un medio de pago', ''));
  Object.entries(COMMERCIAL_PAYMENT_CONFIG).forEach(([key, config]) => {
    if (!config.enabled) return;
    commercialPaymentSelect.add(new Option(config.label, key));
  });
  commercialPaymentSelect.value = COMMERCIAL_PAYMENT_CONFIG[selected]?.enabled ? selected : '';
  if (commercialPaymentDetails) {
    commercialPaymentDetails.replaceChildren();
    const active = Object.values(COMMERCIAL_PAYMENT_CONFIG).some(option => option.enabled);
    commercialPaymentDetails.textContent = active
      ? 'Elegí un medio para ver las instrucciones y los datos de pago.'
      : 'Los medios de pago todavía están en preparación. No se puede enviar una solicitud comercial hasta que Movida habilite y publique los datos reales de cobro.';
  }
  if (commercialProofInput) commercialProofInput.disabled = true;
  if (commercialSubmit) commercialSubmit.disabled = true;
}

function renderCommercialPaymentDetails() {
  const key = commercialPaymentSelect?.value || '';
  const config = COMMERCIAL_PAYMENT_CONFIG[key];
  if (commercialPaymentDetails) commercialPaymentDetails.replaceChildren();
  if (!config?.enabled || !commercialPaymentDetails) {
    if (commercialProofInput) commercialProofInput.disabled = true;
    if (commercialSubmit) commercialSubmit.disabled = true;
    return;
  }
  const heading = document.createElement('strong');
  heading.textContent = config.label;
  commercialPaymentDetails.appendChild(heading);
  const addLine = (label, value) => {
    if (!value) return;
    const line = document.createElement('p');
    line.textContent = label ? label + ': ' + value : value;
    commercialPaymentDetails.appendChild(line);
  };
  addLine('', config.instructions);
  addLine('Titular', config.holder);
  addLine('Alias', config.alias);
  addLine('CBU', config.cbu);
  if (config.qr_image) {
    const image = document.createElement('img');
    image.src = config.qr_image;
    image.alt = 'Código QR para realizar el pago';
    image.loading = 'lazy';
    commercialPaymentDetails.appendChild(image);
  }
  if (config.payment_url) {
    const link = document.createElement('a');
    link.href = config.payment_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Abrir plataforma de pago';
    commercialPaymentDetails.appendChild(link);
  }
  const note = document.createElement('p');
  note.textContent = 'Una vez realizado el pago, adjuntá el comprobante. El pago será verificado manualmente por Movida.';
  commercialPaymentDetails.appendChild(note);
  if (commercialProofInput) commercialProofInput.disabled = false;
  if (commercialSubmit) commercialSubmit.disabled = false;
}
const closeCommercial = () => {
  commercialModal?.classList.remove('is-open');
  commercialModal?.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('signup-open');
};
const openCommercial = plan => {
  if (commercialPlan) commercialPlan.value = plan || '';
  updateCommercialFields();
  commercialModal?.classList.add('is-open');
  commercialModal?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('signup-open');
  commercialModal?.querySelector('input')?.focus();
};
function updateCommercialFields() {
  const plan = commercialPlan?.value || '';
  const hasFeatured = plan === 'featured_monthly' || plan === 'featured_video_combo';
  const hasVideo = plan === 'video_once' || plan === 'featured_video_combo';
  if (commercialBillingWrap) commercialBillingWrap.hidden = !hasFeatured;
  if (commercialImagesWrap) commercialImagesWrap.hidden = !hasFeatured;
  if (commercialImagesHelp) commercialImagesHelp.hidden = !hasFeatured;
  if (commercialImagesInput) commercialImagesInput.required = hasFeatured;
  if (commercialVideoWrap) {
    commercialVideoWrap.hidden = !hasVideo;
    const videoInput = commercialVideoWrap.querySelector('input');
    if (videoInput) videoInput.required = hasVideo;
  }
  if (commercialPrice) commercialPrice.textContent = commercialPriceFor();
  refreshCommercialPaymentOptions();
}
commercialBilling?.addEventListener('change', () => {
  if (commercialPrice) commercialPrice.textContent = commercialPriceFor();
});
commercialPaymentSelect?.addEventListener('change', renderCommercialPaymentDetails);
refreshCommercialPaymentOptions();
commercialPlan?.addEventListener('change', updateCommercialFields);
document.querySelectorAll('[data-plan]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const selectedPlan = link.dataset.plan || '';
    if (selectedPlan === 'Presencia Básica') {
      if (signupPlan) signupPlan.value = 'Presencia Básica';
      signupModal?.classList.add('is-open');
      signupModal?.setAttribute('aria-hidden','false');
      document.body.classList.add('signup-open');
      signupModal?.querySelector('input')?.focus();
      return;
    }
    const commercialPlanMap = {
      'Presencia Destacada': 'featured_monthly',
      'Movida en Video': 'video_once',
      'Presencia integral': 'featured_video_combo'
    };
    openCommercial(commercialPlanMap[selectedPlan] || '');
  });
});
document.querySelector('.signup-close')?.addEventListener('click', closeSignup);
document.querySelector('.commercial-close')?.addEventListener('click', closeCommercial);
signupModal?.addEventListener('click', event => {
  if (event.target === signupModal) closeSignup();
});
commercialModal?.addEventListener('click', event => {
  if (event.target === commercialModal) closeCommercial();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (signupModal?.classList.contains('is-open')) closeSignup();
    if (commercialModal?.classList.contains('is-open')) closeCommercial();
  }
});
let signupTurnstileToken = '';
let signupTurnstileWidgetId = null;

function loadSignupTurnstile() {
  const container = document.querySelector('#signup-turnstile');
  if (!container || TURNSTILE_SITE_KEY.startsWith('PENDIENTE_')) {
    if (container) container.textContent = 'Verificación antispam pendiente de configuración. La inscripción se habilitará cuando Movida complete este paso.';
    return;
  }
  const renderWidget = () => {
    if (!window.turnstile || signupTurnstileWidgetId !== null) return;
    signupTurnstileWidgetId = window.turnstile.render(container, {
      sitekey: TURNSTILE_SITE_KEY,
      action: 'guide_signup',
      callback: token => { signupTurnstileToken = token; },
      'expired-callback': () => { signupTurnstileToken = ''; },
      'error-callback': () => { signupTurnstileToken = ''; }
    });
  };
  if (window.turnstile) return renderWidget();
  if (!document.querySelector('script[data-turnstile-loader]')) {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstileLoader = 'true';
    script.onload = renderWidget;
    document.head.appendChild(script);
  }
}
loadSignupTurnstile();

signupForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!signupForm.reportValidity()) return;
  if (!signupTurnstileToken) {
    if (signupStatus) signupStatus.textContent = 'Completá la verificación antispam antes de enviar tu solicitud.';
    return;
  }

  const form = new FormData(signupForm);
  const disciplines = String(form.get('disciplines') || '')
    .split(/[,;\\n]+/)
    .map(value => value.trim())
    .filter(Boolean);

  const payload = {
    first_name: String(form.get('first_name') || '').trim(),
    last_name: String(form.get('last_name') || '').trim(),
    public_name: String(form.get('public_name') || '').trim(),
    profile_type: String(form.get('profile_type') || 'person'),
    country: String(form.get('country') || 'Argentina').trim(),
    province: String(form.get('province') || 'Santa Fe').trim(),
    email: String(form.get('email') || '').trim(),
    whatsapp: String(form.get('whatsapp') || '').trim(),
    locality: String(form.get('locality') || '').trim(),
    area: String(form.get('area') || ''),
    disciplines,
    description: String(form.get('description') || '').trim(),
    website: String(form.get('website') || '').trim(),
    instagram: String(form.get('instagram') || '').trim(),
    facebook: String(form.get('facebook') || '').trim(),
    authorization_accepted: form.get('authorization_accepted') === 'true',
    privacy_accepted: form.get('privacy_accepted') === 'true',
    turnstile_token: signupTurnstileToken
  };

  const submit = signupForm.querySelector('[type="submit"]');
  if (submit) submit.disabled = true;
  if (signupStatus) signupStatus.textContent = 'Enviando tu solicitud segura a Movida…';

  try {
    const response = await fetch(APPLICATION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || 'No pudimos recibir la solicitud. Revisá los datos e intentá nuevamente.');
    }

    signupForm.reset();
    signupTurnstileToken = '';
    if (window.turnstile && signupTurnstileWidgetId !== null) {
      window.turnstile.reset(signupTurnstileWidgetId);
    }
    if (signupStatus) signupStatus.textContent =
      result.message || 'Solicitud recibida. Quedará pendiente de revisión y aprobación de Movida Cultural y Holística.';
  } catch (error) {
    signupTurnstileToken = '';
    if (window.turnstile && signupTurnstileWidgetId !== null) {
      window.turnstile.reset(signupTurnstileWidgetId);
    }
    if (signupStatus) signupStatus.textContent = error.message || 'No pudimos enviar la solicitud. Intentá nuevamente.';
  } finally {
    if (submit) submit.disabled = false;
  }
});


// Formulario comercial independiente de la inscripción Básica.
const commercialForm = document.querySelector('#commercial-form');
const commercialStatus = document.querySelector('#commercial-status');
commercialForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!commercialForm.reportValidity()) return;

  const source = new FormData(commercialForm);
  const plan = String(source.get('plan') || '');
  const billing = String(source.get('billing_cycle') || 'monthly');
  const paymentMethod = String(source.get('payment_method') || '');
  const paymentConfig = COMMERCIAL_PAYMENT_CONFIG[paymentMethod];
  const proof = source.get('payment_proof');
  const images = commercialForm.querySelector('input[name="images"]')?.files;
  const videoUrl = String(source.get('video_url') || '').trim();

  const featured = plan === 'featured_monthly' || plan === 'featured_video_combo';
  const includesVideo = plan === 'video_once' || plan === 'featured_video_combo';
  if (!['featured_monthly', 'video_once', 'featured_video_combo'].includes(plan)) {
    if (commercialStatus) commercialStatus.textContent = 'Seleccioná una modalidad comercial válida.';
    return;
  }
  if (!proof || !proof.size || commercialProofInput?.disabled) {
    if (commercialStatus) commercialStatus.textContent = 'Primero elegí un medio habilitado, consultá sus instrucciones y luego adjuntá el comprobante.';
    return;
  }
  if (proof.size > 3 * 1024 * 1024) {
    if (commercialStatus) commercialStatus.textContent = 'El comprobante no puede superar los 3 MB.';
    return;
  }
  if (!['image/jpeg', 'image/png', 'application/pdf'].includes(proof.type)) {
    if (commercialStatus) commercialStatus.textContent = 'El comprobante debe ser JPG, PNG o PDF.';
    return;
  }
  if (featured && (!images || images.length < 1 || images.length > 8)) {
    if (commercialStatus) commercialStatus.textContent = 'Para Presencia Destacada necesitás adjuntar entre 1 y 8 fotografías.';
    return;
  }
  if (featured && [...images].some(file => file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
    if (commercialStatus) commercialStatus.textContent = 'Cada fotografía debe ser JPG, PNG o WEBP y no superar los 5 MB.';
    return;
  }
  if (includesVideo && !videoUrl) {
    if (commercialStatus) commercialStatus.textContent = 'Ingresá el enlace al video para continuar.';
    return;
  }
  if (!paymentMethod || !paymentConfig?.enabled) {
    if (commercialStatus) commercialStatus.textContent = 'Todavía no hay un medio de pago habilitado. Movida debe configurar los datos reales antes de recibir solicitudes comerciales.';
    return;
  }

  const areaMap = { Cultural: 'cultural', Holística: 'holistica', Ambas: 'ambas' };
  const disciplines = String(source.get('disciplines') || '')
    .split(/[,;\\n]+/)
    .map(value => value.trim())
    .filter(Boolean);
  const offerCode = plan === 'featured_monthly' && billing === 'annual'
    ? 'featured_annual'
    : plan;

  const payload = new FormData();
  payload.append('public_name', String(source.get('public_name') || '').trim());
  payload.append('profile_type', String(source.get('profile_type') || 'person'));
  payload.append('province', String(source.get('province') || 'Santa Fe').trim());
  payload.append('email', String(source.get('email') || '').trim());
  payload.append('phone', String(source.get('whatsapp') || '').trim());
  payload.append('whatsapp', String(source.get('whatsapp') || '').trim());
  payload.append('locality', String(source.get('locality') || '').trim());
  payload.append('area', areaMap[String(source.get('area') || '')] || '');
  payload.append('disciplines', JSON.stringify(disciplines));
  payload.append('presentation', String(source.get('description') || '').trim());
  payload.append('website', String(source.get('website') || '').trim());
  payload.append('instagram', String(source.get('instagram') || '').trim());
  payload.append('facebook', String(source.get('facebook') || '').trim());
  payload.append('offer_code', offerCode);
  payload.append('payment_method', paymentMethod);
  payload.append('authorization_accepted', 'true');
  if (includesVideo) payload.append('video_url', videoUrl);
  payload.append('payment_proof', proof, proof.name);
  if (featured && images) {
    [...images].forEach(file => payload.append('images', file, file.name));
  }

  const submit = commercialForm.querySelector('[type="submit"]');
  if (submit) submit.disabled = true;
  if (commercialStatus) commercialStatus.textContent = 'Enviando tu solicitud comercial de forma segura…';

  try {
    const response = await fetch(COMMERCIAL_APPLICATION_URL, {
      method: 'POST',
      body: payload
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || 'No pudimos recibir la solicitud. Revisá los datos e intentá nuevamente.');
    }
    commercialForm.reset();
    updateCommercialFields();
    if (commercialStatus) commercialStatus.textContent =
      result.message || 'Solicitud recibida. Quedará pendiente de revisión; el pago se confirma únicamente después de verificarlo.';
  } catch (error) {
    if (commercialStatus) commercialStatus.textContent = error.message || 'No pudimos enviar la solicitud. Intentá nuevamente.';
  } finally {
    if (submit) submit.disabled = false;
  }
});
