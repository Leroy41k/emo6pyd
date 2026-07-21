// Smooth scroll
function scrollToSection(selector) {
  const el = document.querySelector(selector);
  if (!el) return;

  const offset = 72;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

// Burger menu
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && navLinks.classList.contains('open')) {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

// Navbar shadow on scroll
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  nav.style.boxShadow = window.scrollY > 10
    ? '0 4px 24px rgba(13,37,80,0.13)'
    : '0 2px 12px rgba(13,37,80,0.07)';
}, { passive: true });

// Form submit
const ctaForm = document.getElementById('ctaForm');
const formMsg = document.getElementById('formMessage');
const nameInput = document.getElementById('nameInput');
const phoneInput = document.getElementById('phoneInput');
const serviceInput = document.getElementById('service');
const websiteInput = document.getElementById('websiteInput');
const formStartedAt = document.getElementById('formStartedAt');
const servicePicker = document.getElementById('servicePicker');
const serviceSearch = document.getElementById('serviceSearch');
const serviceDropdown = document.getElementById('serviceDropdown');
const serviceOptions = Array.from(document.querySelectorAll('.service-option'));
const serviceEmpty = document.getElementById('serviceEmpty');

if (formStartedAt) {
  formStartedAt.value = String(Date.now());
}

function normalizeRuPhone(value) {
  const digits = String(value || '').replace(/\D+/g, '');
  if (digits.length === 10 && digits.startsWith('9')) return '7' + digits;
  if (digits.length === 11 && digits.startsWith('8')) return '7' + digits.slice(1);
  return digits;
}

function isValidRuPhone(value) {
  const digits = normalizeRuPhone(value);
  return /^79\d{9}$/.test(digits) && !/(\d)\1{6,}/.test(digits);
}

function getAmountFromText(value) {
  const match = String(value || '').replace(/\s+/g, '').match(/(\d{3,6})/);
  return match ? Number(match[1]) : 4500;
}

function buildPaymentUrl(service, amount) {
  const params = new URLSearchParams({
    service,
    amount: String(amount)
  });
  return 'payment.html?' + params.toString();
}

function initDemoPaymentButtons() {
  document.querySelectorAll('.service-card .price-row').forEach(row => {
    if (row.querySelector('.pay-link')) return;

    const card = row.closest('.service-card');
    const title = card?.querySelector('h4')?.textContent?.trim() || 'Услуга';
    const priceText = row.querySelector('.price')?.textContent || '';
    const amount = getAmountFromText(priceText);
    const payLink = document.createElement('a');
    payLink.className = 'pay-link';
    payLink.href = buildPaymentUrl(title, amount);
    payLink.textContent = 'Оплатить';
    row.appendChild(payLink);
  });
}

initDemoPaymentButtons();



function escapeLectureHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderLectureVideo(video) {
  const title = escapeLectureHtml(video.title || '\u041b\u0435\u043a\u0446\u0438\u044f');
  const description = escapeLectureHtml(video.description || '');
  const src = escapeLectureHtml(video.file_path || '');
  return '<article class="lecture-card">' +
    '<video controls preload="metadata" src="' + src + '"></video>' +
    '<div class="lecture-card-body">' +
      '<h4>' + title + '</h4>' +
      (description ? '<p>' + description + '</p>' : '') +
    '</div>' +
  '</article>';
}

function renderLectures(categories, fallbackVideos = []) {
  const section = document.getElementById('lecturesSection');
  const track = document.getElementById('lecturesTrack');
  if (!section || !track) return;

  let lectureGroups = Array.isArray(categories) ? categories : [];
  if (!lectureGroups.length && Array.isArray(fallbackVideos) && fallbackVideos.length) {
    lectureGroups = [{ title: '\u041e\u0431\u0449\u0438\u0435 \u043b\u0435\u043a\u0446\u0438\u0438', description: '', videos: fallbackVideos }];
  }
  lectureGroups = lectureGroups.filter(group => Array.isArray(group.videos) && group.videos.length > 0);

  if (!lectureGroups.length) {
    section.classList.add('hidden');
    track.innerHTML = '';
    return;
  }

  track.innerHTML = lectureGroups.map((group, index) => {
    const title = escapeLectureHtml(group.title || '\u041f\u0440\u043e\u0431\u043b\u0435\u043c\u0430');
    const description = escapeLectureHtml(group.description || '');
    const albumId = 'lectureAlbum' + index;
    const count = Array.isArray(group.videos) ? group.videos.length : 0;
    return '<article class="lecture-problem-card">' +
      '<button class="lecture-problem-toggle" type="button" data-lecture-toggle aria-expanded="false" aria-controls="' + albumId + '">' +
        '<span class="lecture-problem-main">' +
          '<span class="lecture-problem-kicker">\u041f\u0440\u043e\u0431\u043b\u0435\u043c\u0430</span>' +
          '<span class="lecture-problem-title">' + title + '</span>' +
        '</span>' +
        '<span class="lecture-problem-side">' +
          '<span class="lecture-problem-count">' + count + ' \u043b\u0435\u043a\u0446.</span>' +
          '<span class="lecture-problem-icon" aria-hidden="true">+</span>' +
        '</span>' +
      '</button>' +
      '<div class="lecture-album" id="' + albumId + '" hidden>' +
        (description ? '<p class="lecture-album-description">' + description + '</p>' : '') +
        '<div class="lectures-track" aria-label="' + title + '">' +
          group.videos.map(renderLectureVideo).join('') +
        '</div>' +
      '</div>' +
    '</article>';
  }).join('');
  section.classList.remove('hidden');
}

function initLectureAlbums() {
  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-lecture-toggle]');
    if (!toggle) return;
    const album = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!album) return;
    const card = toggle.closest('.lecture-problem-card');
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    album.hidden = isOpen;
    card?.classList.toggle('is-open', !isOpen);
  });
}

async function loadLectures() {
  const section = document.getElementById('lecturesSection');
  if (!section) return;
  try {
    const res = await fetch('backend/api.php?action=article_videos');
    if (!res.ok) throw new Error('video load failed');
    const data = await res.json();
    renderLectures(data?.data?.categories || [], data?.data?.videos || []);
  } catch (error) {
    renderLectures([]);
  }
}

initLectureAlbums();
loadLectures();

function escapeChatHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function initGlobalChat() {
  if (document.getElementById('chatLauncher')) return;

  const markup = [
    '<div class="floating-chat site-text-ignore">',
      '<section class="chat-popup" id="chatPopup" role="dialog" aria-modal="false" aria-labelledby="chatPopupTitle" hidden>',
        '<header class="chat-popup-head">',
          '<div>',
            '<span class="chat-presence"><span aria-hidden="true"></span>&#1042;&#1086;&#1087;&#1088;&#1086;&#1089; &#1089;&#1087;&#1077;&#1094;&#1080;&#1072;&#1083;&#1080;&#1089;&#1090;&#1091;</span>',
            '<h2 id="chatPopupTitle">&#1047;&#1072;&#1076;&#1072;&#1090;&#1100; &#1074;&#1086;&#1087;&#1088;&#1086;&#1089; &#1040;&#1085;&#1085;&#1077;</h2>',
          '</div>',
          '<button class="chat-close" id="chatClose" type="button" aria-label="&#1047;&#1072;&#1082;&#1088;&#1099;&#1090;&#1100; &#1095;&#1072;&#1090;" title="&#1047;&#1072;&#1082;&#1088;&#1099;&#1090;&#1100;">&times;</button>',
        '</header>',
        '<div class="article-chat-messages" id="articleChatMessages" aria-live="polite"></div>',
        '<form class="article-chat-form" id="articleChatForm">',
          '<input type="text" id="chatWebsite" name="website" tabindex="-1" autocomplete="off" class="spam-field" aria-hidden="true">',
          '<input type="hidden" id="chatStartedAt" name="form_started_at">',
          '<details class="chat-identity">',
            '<summary>&#1055;&#1088;&#1077;&#1076;&#1089;&#1090;&#1072;&#1074;&#1080;&#1090;&#1100;&#1089;&#1103; <span>(&#1085;&#1077;&#1086;&#1073;&#1103;&#1079;&#1072;&#1090;&#1077;&#1083;&#1100;&#1085;&#1086;)</span></summary>',
            '<input type="text" id="chatName" autocomplete="name" placeholder="&#1042;&#1072;&#1096;&#1077; &#1080;&#1084;&#1103;">',
          '</details>',
          '<div class="chat-compose">',
            '<textarea id="chatMessage" rows="1" placeholder="&#1053;&#1072;&#1087;&#1080;&#1096;&#1080;&#1090;&#1077; &#1089;&#1086;&#1086;&#1073;&#1097;&#1077;&#1085;&#1080;&#1077;..." required></textarea>',
            '<button type="submit" class="chat-send" aria-label="&#1054;&#1090;&#1087;&#1088;&#1072;&#1074;&#1080;&#1090;&#1100;" title="&#1054;&#1090;&#1087;&#1088;&#1072;&#1074;&#1080;&#1090;&#1100;">&#8593;</button>',
          '</div>',
          '<p class="chat-contact-note">&#1050;&#1086;&#1085;&#1090;&#1072;&#1082;&#1090; &#1084;&#1086;&#1078;&#1085;&#1086; &#1086;&#1089;&#1090;&#1072;&#1074;&#1080;&#1090;&#1100; &#1074; &#1089;&#1086;&#1086;&#1073;&#1097;&#1077;&#1085;&#1080;&#1080;, &#1077;&#1089;&#1083;&#1080; &#1085;&#1091;&#1078;&#1085;&#1072; &#1083;&#1080;&#1095;&#1085;&#1072;&#1103; &#1089;&#1074;&#1103;&#1079;&#1100;.</p>',
          '<div class="form-message" id="chatStatus"></div>',
        '</form>',
      '</section>',
      '<button class="chat-launcher" id="chatLauncher" type="button" aria-expanded="false" aria-controls="chatPopup">',
        '<span class="chat-launch-icon" aria-hidden="true"></span>',
        '<span>&#1047;&#1072;&#1076;&#1072;&#1090;&#1100; &#1074;&#1086;&#1087;&#1088;&#1086;&#1089;</span>',
      '</button>',
    '</div>'
  ].join('');

  document.body.insertAdjacentHTML('beforeend', markup);

  const form = document.getElementById('articleChatForm');
  const messages = document.getElementById('articleChatMessages');
  const status = document.getElementById('chatStatus');
  const startedAt = document.getElementById('chatStartedAt');
  const popup = document.getElementById('chatPopup');
  const launcher = document.getElementById('chatLauncher');
  const closeButton = document.getElementById('chatClose');
  const nameInput = document.getElementById('chatName');
  const messageInput = document.getElementById('chatMessage');
  const tokenKey = 'article_chat_thread_token';
  const nameKey = 'article_chat_visitor_name';

  function createToken() {
    if (window.crypto?.getRandomValues) {
      const bytes = new Uint8Array(18);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, byte => byte.toString(36).padStart(2, '0')).join('');
    }
    return 'chat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 16);
  }

  function getToken() {
    let token = localStorage.getItem(tokenKey);
    if (!token) {
      token = createToken();
      localStorage.setItem(tokenKey, token);
    }
    return token;
  }

  function welcomeMessage() {
    return '<div class="chat-welcome"><strong>\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435!</strong><span>\u041e\u043f\u0438\u0448\u0438\u0442\u0435 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u044e, \u0438 \u0410\u043d\u043d\u0430 \u043e\u0442\u0432\u0435\u0442\u0438\u0442 \u0432 \u044d\u0442\u043e\u043c \u0434\u0438\u0430\u043b\u043e\u0433\u0435.</span></div>';
  }

  function renderMessages(items) {
    if (!Array.isArray(items) || items.length === 0) {
      messages.innerHTML = welcomeMessage();
      return;
    }
    messages.innerHTML = items.map(item => {
      const isAdmin = item.author === 'admin';
      const author = isAdmin
        ? '\u041e\u0442\u0432\u0435\u0442 \u0441\u043f\u0435\u0446\u0438\u0430\u043b\u0438\u0441\u0442\u0430'
        : escapeChatHtml(item.visitor_name || '\u0412\u044b');
      return '<div class="article-chat-message ' + (isAdmin ? 'admin' : 'visitor') + '">' +
        '<div class="article-chat-meta">' + author + ' \u00b7 ' + escapeChatHtml(item.created_at || '') + '</div>' +
        '<div>' + escapeChatHtml(item.message || '') + '</div>' +
      '</div>';
    }).join('');
    messages.scrollTop = messages.scrollHeight;
  }

  async function loadChat() {
    try {
      const response = await fetch('backend/api.php?action=article_chat&thread_token=' + encodeURIComponent(getToken()));
      if (!response.ok) throw new Error('chat load failed');
      const data = await response.json();
      renderMessages(data?.data?.messages || []);
    } catch (error) {
      messages.innerHTML = '<div class="chat-welcome"><span>\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u0434\u0438\u0430\u043b\u043e\u0433.</span></div>';
    }
  }

  function showStatus(text, type) {
    status.textContent = text;
    status.className = 'form-message ' + type;
  }

  function setOpen(isOpen) {
    popup.hidden = !isOpen;
    launcher.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      loadChat();
      window.setTimeout(() => messageInput.focus(), 80);
    }
  }

  launcher.addEventListener('click', () => setOpen(popup.hidden));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !popup.hidden) setOpen(false);
  });

  nameInput.value = localStorage.getItem(nameKey) || '';
  startedAt.value = String(Date.now());
  renderMessages([]);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const payload = {
      thread_token: getToken(),
      name: nameInput.value.trim(),
      message: messageInput.value.trim(),
      website: document.getElementById('chatWebsite').value.trim(),
      form_started_at: Number(startedAt.value || 0)
    };

    if (!payload.message) {
      showStatus('\u041d\u0430\u043f\u0438\u0448\u0438\u0442\u0435 \u0432\u043e\u043f\u0440\u043e\u0441.', 'error');
      return;
    }

    try {
      const response = await fetch('backend/api.php?action=article_chat_send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0435');
      }
      messageInput.value = '';
      if (payload.name) localStorage.setItem(nameKey, payload.name);
      startedAt.value = String(Date.now());
      showStatus('\u0421\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0435 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u043e.', 'success');
      await loadChat();
    } catch (error) {
      showStatus(error.message || '\u041e\u0448\u0438\u0431\u043a\u0430 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0438.', 'error');
    }
  });

  window.setInterval(() => {
    if (!popup.hidden) loadChat();
  }, 15000);
}

initGlobalChat();

function currentEditablePage() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  return page === '' ? 'index.html' : page;
}

function compactEditableText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function isEditableSkipped(node) {
  const skipTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'NAV', 'FOOTER', 'HEADER']);
  let parent = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  while (parent) {
    if (skipTags.has(parent.tagName)) return true;
    if (parent.hidden || parent.hasAttribute?.('hidden')) return true;
    if (parent.classList?.contains('spam-field') || parent.classList?.contains('hidden') || parent.classList?.contains('site-text-ignore')) return true;
    parent = parent.parentElement;
  }
  return false;
}

const editableTextSelector = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,span,small,a,button,label';
const editableTextTags = new Set(editableTextSelector.split(',').map(tag => tag.toUpperCase()));

function hasEditableTextAncestor(el) {
  let parent = el.parentElement;
  while (parent) {
    if (editableTextTags.has(parent.tagName)) return true;
    parent = parent.parentElement;
  }
  return false;
}

function editableElementText(el) {
  return compactEditableText(el.textContent || '');
}

function shouldEditTextElement(el, value) {
  if (!editableTextTags.has(el.tagName)) return false;
  if (isEditableSkipped(el) || hasEditableTextAncestor(el)) return false;
  if (!value || value.length < 2) return false;
  if (/^[\p{P}\p{S}\s]+$/u.test(value)) return false;
  return true;
}

function editableTextElements() {
  return Array.from(document.body.querySelectorAll(editableTextSelector))
    .filter(el => shouldEditTextElement(el, editableElementText(el)));
}

function applySiteTextOverrides(texts) {
  const page = currentEditablePage();
  editableTextElements().forEach((el, index) => {
    const key = page + '|text|' + (index + 1);
    if (Object.prototype.hasOwnProperty.call(texts, key)) {
      el.textContent = texts[key];
    }
  });
}

async function loadSiteTextOverrides() {
  if (!document.body || window.location.pathname.endsWith('/admin.html')) return;
  try {
    const res = await fetch('backend/api.php?action=site_texts&page=' + encodeURIComponent(currentEditablePage()));
    if (!res.ok) return;
    const data = await res.json();
    applySiteTextOverrides(data?.data?.texts || {});
  } catch (error) {
    // Static pages keep their built-in text when the backend is unavailable.
  }
}

loadSiteTextOverrides();function normalizeSearch(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function openServiceDropdown() {
  servicePicker?.classList.add('open');
}

function closeServiceDropdown() {
  servicePicker?.classList.remove('open');
}

function filterServices(query) {
  const normalizedQuery = normalizeSearch(query);
  let visibleCount = 0;

  serviceOptions.forEach(option => {
    const text = normalizeSearch(option.textContent || '');
    const isVisible = !normalizedQuery || text.includes(normalizedQuery);
    option.classList.toggle('hidden', !isVisible);
    if (isVisible) visibleCount += 1;
  });

  serviceEmpty?.classList.toggle('visible', visibleCount === 0);
}

function setService(value) {
  if (serviceInput) serviceInput.value = value;
  if (serviceSearch) serviceSearch.value = value;
  servicePicker?.classList.remove('error');
}

if (servicePicker && serviceSearch && serviceDropdown && serviceInput) {
  serviceSearch.addEventListener('focus', () => {
    filterServices(serviceSearch.value);
    openServiceDropdown();
  });

  serviceSearch.addEventListener('input', () => {
    serviceInput.value = '';
    servicePicker.classList.remove('error');
    filterServices(serviceSearch.value);
    openServiceDropdown();
  });

  serviceOptions.forEach(option => {
    option.addEventListener('click', () => {
      setService(option.dataset.value || option.textContent.trim());
      closeServiceDropdown();
    });
  });

  document.addEventListener('click', (event) => {
    if (!servicePicker.contains(event.target)) {
      closeServiceDropdown();
    }
  });

  serviceSearch.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeServiceDropdown();
      serviceSearch.blur();
    }
  });
}

if (ctaForm && formMsg && nameInput && phoneInput && serviceInput) {
  ctaForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const service = serviceInput.value.trim();

    let valid = true;
    [nameInput, phoneInput, serviceSearch].forEach(el => el?.classList.remove('error'));
    servicePicker?.classList.remove('error');

    if (!name) {
      nameInput.classList.add('error');
      valid = false;
    }

    if (!isValidRuPhone(phone)) {
      phoneInput.classList.add('error');
      valid = false;
    }

    if (!service) {
      serviceSearch?.classList.add('error');
      servicePicker?.classList.add('error');
      valid = false;
    }

    if (!valid) {
      showMessage('Пожалуйста, заполните все поля.', 'error');
      return;
    }

    const btn = ctaForm.querySelector('.btn-cta');
    btn.disabled = true;
    btn.textContent = 'Отправляем...';

    try {
      const res = await fetch('backend/api.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          service,
          website: websiteInput?.value || '',
          form_started_at: Number(formStartedAt?.value || 0)
        })
      });

      if (!res.ok) throw new Error('Server error');

      const data = await res.json();

      if (data.success) {
        showMessage('Заявка принята! Мы свяжемся с вами в ближайшее время.', 'success');
        ctaForm.reset();
        serviceInput.value = '';
        if (serviceSearch) serviceSearch.value = '';
        if (formStartedAt) formStartedAt.value = String(Date.now());
      } else {
        showMessage(data.message || 'Произошла ошибка. Попробуйте ещё раз.', 'error');
      }
    } catch (err) {
      console.error(err);
      showMessage('Ошибка соединения с сервером. Попробуйте позже.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Записаться';
    }
  });
}

function showMessage(text, type) {
  if (!formMsg) return;

  formMsg.textContent = text;
  formMsg.className = 'form-message ' + type;
  setTimeout(() => {
    formMsg.textContent = '';
    formMsg.className = 'form-message';
  }, 6000);
}

// Fade-in on scroll
const fadeEls = document.querySelectorAll(
  '.service-card, .content-block'
);

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animation = 'fadeUp .5s ease both';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => {
  el.style.opacity = '0';
  observer.observe(el);
});

function selectService(serviceName) {
  setService(serviceName);

  document.querySelector('#cta')?.scrollIntoView({
    behavior: 'smooth'
  });
}
