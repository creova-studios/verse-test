const siteIntro = document.querySelector('[data-site-intro]');
const reducedMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (siteIntro && !reducedMotionPreference) {
  let introSeen = false;
  try {
    introSeen = window.sessionStorage.getItem('verse-intro-seen') === 'true';
  } catch {
    introSeen = false;
  }

  if (!introSeen) {
    siteIntro.hidden = false;
    window.setTimeout(() => siteIntro.setAttribute('data-leaving', ''), 3200);
    window.setTimeout(() => {
      siteIntro.hidden = true;
      siteIntro.removeAttribute('data-leaving');
      try {
        window.sessionStorage.setItem('verse-intro-seen', 'true');
      } catch {
        // The intro remains optional when storage is unavailable.
      }
    }, 4000);
  }
}

const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#site-nav');

const closeMenu = ({ restoreFocus = false } = {}) => {
  menuButton?.setAttribute('aria-expanded', 'false');
  navigation?.removeAttribute('data-open');
  if (restoreFocus) menuButton?.focus();
};

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation?.toggleAttribute('data-open', !isOpen);
});

navigation?.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLAnchorElement)) return;
  closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu({ restoreFocus: true });
  }
});

document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const fieldStudio = document.querySelector('[data-field-studio]');
const studioState = {
  form: 'relaxed',
  weather: 'open',
  ritual: 'worn',
};

const studioOptions = {
  form: ['relaxed', 'precise', 'fluid'],
  weather: ['open', 'sheltered', 'layered'],
  ritual: ['worn', 'folded', 'carried'],
};

const studioCopy = {
  form: {
    relaxed: 'Ease sets the form.',
    precise: 'A clean line holds the form.',
    fluid: 'Movement redraws the form.',
  },
  weather: {
    open: 'Open to the air.',
    sheltered: 'Sheltered when weather turns.',
    layered: 'Layered for a changing day.',
  },
  ritual: {
    worn: 'Worn close.',
    folded: 'Folded when the moment shifts.',
    carried: 'Carried into the ordinary.',
  },
};

const getStudyNumber = () => {
  const index = (studioOptions.form.indexOf(studioState.form) * 9)
    + (studioOptions.weather.indexOf(studioState.weather) * 3)
    + studioOptions.ritual.indexOf(studioState.ritual)
    + 1;
  return String(index).padStart(3, '0');
};

const getStudyLine = () => [
  studioCopy.form[studioState.form],
  studioCopy.weather[studioState.weather],
  studioCopy.ritual[studioState.ritual],
].join(' ');

const renderStudio = ({ clearStatus = true } = {}) => {
  if (!fieldStudio) return;
  const stage = fieldStudio.querySelector('[data-studio-stage]');
  const number = getStudyNumber();
  const code = `STUDY / ${number}`;

  if (stage instanceof HTMLElement) {
    stage.dataset.form = studioState.form;
    stage.dataset.weather = studioState.weather;
    stage.dataset.ritual = studioState.ritual;
  }
  fieldStudio.querySelectorAll('[data-study-number], [data-study-code]').forEach((element) => {
    element.textContent = code;
  });
  const line = fieldStudio.querySelector('[data-study-line]');
  if (line) line.textContent = getStudyLine();

  Object.entries(studioState).forEach(([name, value]) => {
    fieldStudio.querySelectorAll(`[data-studio-choice="${name}"]`).forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.value === value));
    });
    const hiddenInput = document.querySelector(`input[name="${name}"]`);
    if (hiddenInput instanceof HTMLInputElement) hiddenInput.value = value;
  });

  if (clearStatus) {
    const status = fieldStudio.querySelector('[data-studio-status]');
    if (status) status.textContent = '';
  }
};

const copyWithSelection = (text) => {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  return copied;
};

const getStudyText = () => `STUDY / ${getStudyNumber()}\n${getStudyLine()}\nVERSE, a CREOVA imprint · https://verse.creova.one`;

const copyStudy = async () => {
  const status = fieldStudio?.querySelector('[data-studio-status]');
  try {
    const text = getStudyText();
    const copied = copyWithSelection(text);
    if (!copied && navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    if (!copied && !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    if (status) status.textContent = 'Study copied and ready to share.';
  } catch {
    if (status) status.textContent = 'Copy was unavailable. Select the study text to save it.';
  }
};

if (fieldStudio) {
  fieldStudio.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const choiceButton = event.target.closest('[data-studio-choice]');
    if (choiceButton instanceof HTMLButtonElement) {
      const choice = choiceButton.dataset.studioChoice;
      const value = choiceButton.dataset.value;
      if (choice && value && choice in studioState && studioOptions[choice].includes(value)) {
        studioState[choice] = value;
        renderStudio();
      }
    }
  });

  fieldStudio.querySelector('[data-compose-another]')?.addEventListener('click', () => {
    const previous = JSON.stringify(studioState);
    do {
      Object.entries(studioOptions).forEach(([name, values]) => {
        studioState[name] = values[Math.floor(Math.random() * values.length)];
      });
    } while (JSON.stringify(studioState) === previous);
    renderStudio({ clearStatus: false });
    const status = fieldStudio.querySelector('[data-studio-status]');
    if (status) status.textContent = 'A new study direction has been composed.';
  });

  fieldStudio.querySelector('[data-copy-study]')?.addEventListener('click', copyStudy);

  fieldStudio.querySelector('[data-share-study]')?.addEventListener('click', async () => {
    const status = fieldStudio.querySelector('[data-studio-status]');
    if (!navigator.share) {
      await copyStudy();
      return;
    }
    try {
      await navigator.share({
        title: `VERSE Study / ${getStudyNumber()}`,
        text: getStudyLine(),
        url: 'https://verse.creova.one/#field-studio',
      });
      if (status) status.textContent = 'Study shared.';
    } catch (error) {
      if (error.name !== 'AbortError' && status) status.textContent = 'Sharing was unavailable. Try copying the study instead.';
    }
  });

  fieldStudio.querySelector('[data-follow-study]')?.addEventListener('click', () => {
    renderStudio({ clearStatus: false });
    document.querySelector('#interest')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    window.setTimeout(() => document.querySelector('#email')?.focus({ preventScroll: true }), 450);
  });

  renderStudio();
}

const interestForm = document.querySelector('[data-interest-form]');
const formStatus = document.querySelector('[data-form-status]');

const requestedIntent = new URLSearchParams(window.location.search).get('intent');
if (['wear', 'collaborate', 'follow'].includes(requestedIntent)) {
  const intentInput = document.querySelector(`input[name="intent"][value="${requestedIntent}"]`);
  if (intentInput instanceof HTMLInputElement) intentInput.checked = true;
}

interestForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!(interestForm instanceof HTMLFormElement) || !interestForm.reportValidity()) return;

  const submitButton = interestForm.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(interestForm).entries());
  if (formStatus) formStatus.textContent = 'Registering your interest…';
  if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

  try {
    const response = await fetch(interestForm.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'We could not save your interest.');

    interestForm.reset();
    renderStudio();
    if (formStatus) formStatus.textContent = 'Thank you. Your interest is registered; no order or reservation has been created. Your Field Studio study remains available above.';
  } catch (error) {
    if (formStatus) formStatus.textContent = `${error.message} Please try again or email support@creova.one.`;
  } finally {
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
  }
});
