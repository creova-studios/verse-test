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

const studioLabels = {
  form: { relaxed: 'Relaxed', precise: 'Precise', fluid: 'Fluid' },
  weather: { open: 'Open', sheltered: 'Sheltered', layered: 'Layered' },
  ritual: { worn: 'Worn', folded: 'Folded', carried: 'Carried' },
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

const studioReadings = {
  form: {
    relaxed: ['Open volume', 'Room around the body keeps movement as the starting point.'],
    precise: ['Held geometry', 'A closer outline gives each seam and proportion more visual weight.'],
    fluid: ['Moving line', 'The silhouette is allowed to shift rather than resolve into one fixed edge.'],
  },
  weather: {
    open: ['Air in the system', 'Exposure and changing temperature remain part of the study.'],
    sheltered: ['A protective edge', 'Coverage gathers around the body when conditions turn.'],
    layered: ['Changeable response', 'The direction leaves room to add, remove, and adapt through the day.'],
  },
  ritual: {
    worn: ['Daily wear', 'The direction begins with repeated, ordinary use.'],
    folded: ['Pause and return', 'How the piece rests between uses becomes part of its character.'],
    carried: ['Kept within reach', 'The study follows the body even when it is not being worn.'],
  },
};

const requestedStudy = new URLSearchParams(window.location.search);
Object.entries(studioOptions).forEach(([name, values]) => {
  const value = requestedStudy.get(name);
  if (value && values.includes(value)) studioState[name] = value;
});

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

const getStudyUrl = () => {
  const url = new URL('https://verse.creova.one/');
  Object.entries(studioState).forEach(([name, value]) => url.searchParams.set(name, value));
  url.hash = 'field-studio';
  return url.toString();
};

const syncStudioUrl = () => {
  const url = new URL(window.location.href);
  Object.entries(studioState).forEach(([name, value]) => url.searchParams.set(name, value));
  url.hash = 'field-studio';
  window.history.replaceState({}, '', url);
};

const renderStudio = ({ clearStatus = true, syncUrl = false } = {}) => {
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
    const [title, note] = studioReadings[name][value];
    const titleElement = fieldStudio.querySelector(`[data-reading-${name}-title]`);
    const noteElement = fieldStudio.querySelector(`[data-reading-${name}-note]`);
    if (titleElement) titleElement.textContent = title;
    if (noteElement) noteElement.textContent = note;
  });

  Object.entries(studioState).forEach(([name, value]) => {
    fieldStudio.querySelectorAll(`[data-studio-choice="${name}"]`).forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.value === value));
    });
    const hiddenInput = document.querySelector(`input[name="${name}"]`);
    if (hiddenInput instanceof HTMLInputElement) hiddenInput.value = value;
    fieldStudio.querySelectorAll(`[data-study-${name}]`).forEach((element) => {
      element.textContent = studioLabels[name][value];
    });
  });

  if (syncUrl) syncStudioUrl();

  const tag = fieldStudio.querySelector('.studio-field-tag');
  if (!reducedMotionPreference && tag instanceof HTMLElement && typeof tag.animate === 'function') {
    tag.animate(
      [{ transform: 'rotate(-1.1deg)' }, { transform: 'rotate(1.2deg)' }],
      { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }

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

const getStudyText = () => `STUDY / ${getStudyNumber()}\n${getStudyLine()}\n${getStudyUrl()}\nVERSE, a CREOVA imprint · concept study, nothing for sale`;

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

let studioView = 'composition';
let easePart = 'body';
let easeTourTimeouts = [];

const setStudioView = (view) => {
  if (!fieldStudio || !['composition', 'ease'].includes(view)) return;
  studioView = view;
  const stage = fieldStudio.querySelector('[data-studio-stage]');
  if (stage instanceof HTMLElement) stage.dataset.studioView = view;
  fieldStudio.querySelectorAll('[data-studio-view]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.studioView === view));
  });
  fieldStudio.querySelectorAll('[data-studio-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.studioPanel !== view;
  });
  const label = fieldStudio.querySelector('[data-studio-view-label]');
  if (label) label.textContent = view === 'ease' ? 'Ease table / body · cuffs · lift' : 'Composition / Form · Weather · Ritual';
};

const getEaseIntensity = () => {
  const input = fieldStudio?.querySelector('[data-ease-intensity]');
  return input instanceof HTMLInputElement ? Number(input.value) : 2;
};

const setEasePart = (part, { announce = true } = {}) => {
  if (!fieldStudio || !['left', 'body', 'right'].includes(part)) return;
  easePart = part;
  const canvas = fieldStudio.querySelector('[data-ease-canvas]');
  if (canvas instanceof SVGElement) canvas.style.setProperty('--ease-level', String(getEaseIntensity()));
  fieldStudio.querySelectorAll('[data-ease-part]').forEach((element) => {
    const selected = element.dataset.easePart === part;
    element.toggleAttribute('data-active', selected);
    element.setAttribute('aria-pressed', String(selected));
  });
  fieldStudio.querySelectorAll('[data-ease-select]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.easeSelect === part));
  });
  const names = { left: 'Left cuff', body: 'Body', right: 'Right cuff' };
  const intensities = { 1: 'quiet', 2: 'measured', 3: 'pronounced' };
  const readout = fieldStudio.querySelector('[data-ease-readout]');
  if (readout) {
    const text = `${names[part]} / ${intensities[getEaseIntensity()]} lift`;
    if (announce || readout.textContent !== text) readout.textContent = text;
  }
};

const stopEaseTour = () => {
  easeTourTimeouts.forEach((timeout) => window.clearTimeout(timeout));
  easeTourTimeouts = [];
  const playButton = fieldStudio?.querySelector('[data-ease-play]');
  if (playButton instanceof HTMLButtonElement) {
    playButton.disabled = false;
    playButton.textContent = 'Play gesture';
  }
};

const playEaseTour = () => {
  if (!fieldStudio) return;
  stopEaseTour();
  setStudioView('ease');
  const playButton = fieldStudio.querySelector('[data-ease-play]');
  if (playButton instanceof HTMLButtonElement) {
    playButton.disabled = true;
    playButton.textContent = 'Playing…';
  }
  if (reducedMotionPreference) {
    setEasePart('body');
    stopEaseTour();
    return;
  }
  ['left', 'body', 'right', 'body'].forEach((part, index, sequence) => {
    easeTourTimeouts.push(window.setTimeout(() => {
      setEasePart(part);
      if (index === sequence.length - 1) stopEaseTour();
    }, index * 720));
  });
};

if (fieldStudio) {
  fieldStudio.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const viewButton = event.target.closest('[data-studio-view]');
    if (viewButton instanceof HTMLButtonElement) {
      stopEaseTour();
      setStudioView(viewButton.dataset.studioView);
      if (viewButton.dataset.studioView === 'ease') setEasePart(easePart, { announce: false });
      return;
    }
    const choiceButton = event.target.closest('[data-studio-choice]');
    if (choiceButton instanceof HTMLButtonElement) {
      const choice = choiceButton.dataset.studioChoice;
      const value = choiceButton.dataset.value;
      if (choice && value && choice in studioState && studioOptions[choice].includes(value)) {
        studioState[choice] = value;
        renderStudio({ syncUrl: true });
      }
    }
    const easeButton = event.target.closest('[data-ease-select]');
    if (easeButton instanceof HTMLButtonElement) {
      stopEaseTour();
      setEasePart(easeButton.dataset.easeSelect);
    }
  });

  fieldStudio.querySelectorAll('[data-ease-part]').forEach((part) => {
    const select = () => {
      stopEaseTour();
      setEasePart(part.dataset.easePart, { announce: document.activeElement === part });
    };
    part.addEventListener('pointerenter', select);
    part.addEventListener('focus', select);
    part.addEventListener('click', select);
    part.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select();
      }
    });
  });

  fieldStudio.querySelector('[data-ease-canvas]')?.addEventListener('pointerleave', () => {
    if (!fieldStudio.contains(document.activeElement)) setEasePart('body', { announce: false });
  });

  fieldStudio.querySelector('[data-ease-intensity]')?.addEventListener('input', (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    const labels = { 1: 'Quiet', 2: 'Measured', 3: 'Pronounced' };
    const output = fieldStudio.querySelector('[data-ease-intensity-label]');
    if (output) output.textContent = labels[event.target.value];
    setEasePart(easePart);
  });

  fieldStudio.querySelector('[data-ease-play]')?.addEventListener('click', playEaseTour);

  fieldStudio.querySelector('[data-compose-another]')?.addEventListener('click', () => {
    const previous = JSON.stringify(studioState);
    do {
      Object.entries(studioOptions).forEach(([name, values]) => {
        studioState[name] = values[Math.floor(Math.random() * values.length)];
      });
    } while (JSON.stringify(studioState) === previous);
    renderStudio({ clearStatus: false, syncUrl: true });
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
        url: getStudyUrl(),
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
  setStudioView(studioView);
  setEasePart(easePart, { announce: false });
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
