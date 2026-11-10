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

const outfitStory = document.querySelector('[data-outfit-story]');

if (outfitStory) {
  const stage = outfitStory.querySelector('[data-story-stage]');
  const status = outfitStory.querySelector('[data-story-status]');
  const position = outfitStory.querySelector('[data-story-position]');
  const nextButton = outfitStory.querySelector('[data-story-next]');
  const replayButton = outfitStory.querySelector('[data-story-replay]');
  const choiceGroup = outfitStory.querySelector('[data-outfit-choices]');
  const choiceButtons = [...outfitStory.querySelectorAll('[data-outfit-choice]')];
  const beats = [...outfitStory.querySelectorAll('[data-story-beat]')];
  const outfitResponses = {
    overshirt: {
      expression: 'uncertain',
      message: 'The overshirt settles. The raised eyebrow says: almost, but not today.',
    },
    shell: {
      expression: 'amused',
      message: 'The weather shell arrives with more drama than the forecast required.',
    },
    guest: {
      expression: 'confident',
      message: 'The guest-marked layer changes the sentence. This one feels right.',
    },
  };

  const setActiveBeat = (name) => {
    const activeIndex = Math.max(0, beats.findIndex((beat) => beat.dataset.storyBeat === name));
    beats.forEach((beat, index) => beat.toggleAttribute('data-active', index === activeIndex));
    if (position) position.textContent = `${String(activeIndex + 1).padStart(2, '0')} / 04`;
  };

  const setStoryState = (state) => {
    if (!(stage instanceof HTMLElement) || !(nextButton instanceof HTMLButtonElement) || !(choiceGroup instanceof HTMLElement)) return;
    stage.dataset.storyState = state;
    const stateConfig = {
      arrival: { beat: 'arrival', expression: 'neutral', status: 'The studio is quiet. Our character has somewhere to be.', next: 'Enter the room', choices: false },
      notice: { beat: 'arrival', expression: 'neutral', status: 'A glance at the window confirms it: the weather has changed its mind.', next: 'Open the wardrobe', choices: false },
      choose: { beat: 'wardrobe', expression: 'uncertain', status: 'The wardrobe opens. Three conceptual layers wait for a decision.', next: '', choices: true },
      try: { beat: 'try', expression: stage.dataset.storyExpression || 'uncertain', status: status?.textContent || '', next: 'Carry the day', choices: true },
      resolved: { beat: 'resolved', expression: 'confident', status: 'Chosen, folded, and carried. The room becomes quiet again.', next: 'Play again', choices: false },
    }[state];
    if (!stateConfig) return;
    stage.dataset.storyExpression = stateConfig.expression;
    if (status && stateConfig.status) status.textContent = stateConfig.status;
    nextButton.hidden = !stateConfig.next;
    if (stateConfig.next) nextButton.firstChild.textContent = `${stateConfig.next} `;
    choiceGroup.hidden = !stateConfig.choices;
    setActiveBeat(stateConfig.beat);
  };

  const resetStory = () => {
    if (!(stage instanceof HTMLElement)) return;
    stage.dataset.storyOutfit = 'base';
    stage.dataset.storyExpression = 'neutral';
    choiceButtons.forEach((button) => button.setAttribute('aria-pressed', 'false'));
    setStoryState('arrival');
  };

  nextButton?.addEventListener('click', () => {
    if (!(stage instanceof HTMLElement)) return;
    const nextState = { arrival: 'notice', notice: 'choose', try: 'resolved', resolved: 'arrival' }[stage.dataset.storyState];
    if (nextState === 'arrival') resetStory();
    else if (nextState) setStoryState(nextState);
  });

  choiceButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (!(stage instanceof HTMLElement)) return;
      const outfit = button.dataset.outfitChoice;
      const response = outfitResponses[outfit];
      if (!outfit || !response) return;
      stage.dataset.storyOutfit = outfit;
      stage.dataset.storyExpression = response.expression;
      if (status) status.textContent = response.message;
      choiceButtons.forEach((choiceButton) => choiceButton.setAttribute('aria-pressed', String(choiceButton === button)));
      setStoryState('try');
    });
  });

  replayButton?.addEventListener('click', resetStory);
  resetStory();
}

const signalDeck = document.querySelector('[data-signal-deck]');

if (signalDeck) {
  const signals = [
    {
      code: 'FORM / SIGNAL 01',
      headline: 'Ease before excess.',
      body: 'Begin with how a form rests, moves, and earns its place in an ordinary day.',
      image: '/assets/long-sleeve-study.svg',
      alt: 'Technical line study of a relaxed long sleeve garment',
      href: '/field-notes#note-001',
    },
    {
      code: 'WEATHER / SIGNAL 02',
      headline: 'Shelter can stay light.',
      body: 'A public study in protection, movement, and the quiet confidence of enough.',
      image: '/assets/shell-study.svg',
      alt: 'Technical line study of a high-neck shell garment',
      href: '/field-notes#note-001',
    },
    {
      code: 'RITUAL / SIGNAL 03',
      headline: 'Folded. Carried. Kept.',
      body: 'Everyday objects become meaningful through repetition, touch, and the lives around them.',
      image: '/assets/object-study.svg',
      alt: 'Technical line study of a square textile object',
      href: '/field-notes#note-001',
    },
    {
      code: 'AUTHORSHIP / SIGNAL 04',
      headline: 'House sets the grammar.',
      body: 'The planned in-house editions establish a language that can return without becoming a uniform.',
      image: '/assets/long-sleeve-study.svg',
      alt: 'Technical line study of a relaxed long sleeve garment',
      href: '/field-notes#note-002',
    },
    {
      code: 'COLLABORATION / SIGNAL 05',
      headline: 'A guest changes the sentence.',
      body: 'Future creator editions should keep authorship visible and establish clear terms before work begins.',
      image: '/assets/shell-study.svg',
      alt: 'Technical line study of a high-neck shell garment',
      href: '/creator-brief',
    },
    {
      code: 'EVIDENCE / SIGNAL 06',
      headline: 'Interest stays an interest.',
      body: 'A raised hand can guide what CREOVA shares next; it is not an order, reservation, or proof of demand.',
      image: '/assets/object-study.svg',
      alt: 'Technical line study of a square textile object',
      href: '/field-notes#note-003',
    },
  ];

  const rotateMs = Number(signalDeck.dataset.rotateMs) || 120000;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const image = signalDeck.querySelector('[data-signal-image]');
  const code = signalDeck.querySelector('[data-signal-code]');
  const headline = signalDeck.querySelector('[data-signal-headline]');
  const body = signalDeck.querySelector('[data-signal-body]');
  const link = signalDeck.querySelector('[data-signal-link]');
  const position = signalDeck.querySelector('[data-signal-position]');
  const status = signalDeck.querySelector('[data-signal-status]');
  const nextButton = signalDeck.querySelector('[data-signal-next]');
  const pauseButton = signalDeck.querySelector('[data-signal-pause]');
  let currentSignal = 0;
  let paused = reducedMotion;
  let timer;
  let queue = [];

  const shuffle = (values) => {
    const shuffled = [...values];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  };

  const refillQueue = () => {
    queue = shuffle(signals.map((_, index) => index).filter((index) => index !== currentSignal));
  };

  const renderSignal = (index, { announce = false } = {}) => {
    const signal = signals[index];
    currentSignal = index;
    if (image instanceof HTMLImageElement) {
      image.src = signal.image;
      image.alt = signal.alt;
    }
    if (code) code.textContent = signal.code;
    if (headline) headline.textContent = signal.headline;
    if (body) body.textContent = signal.body;
    if (link instanceof HTMLAnchorElement) link.href = signal.href;
    if (position) position.textContent = `Signal ${index + 1} of ${signals.length}`;
    if (status) status.textContent = announce ? `${signal.code}: ${signal.headline}` : '';
  };

  const nextSignal = ({ announce = false } = {}) => {
    if (!queue.length) refillQueue();
    renderSignal(queue.shift(), { announce });
  };

  const clearRotation = () => {
    window.clearTimeout(timer);
  };

  const scheduleRotation = () => {
    clearRotation();
    if (paused || document.hidden) return;
    timer = window.setTimeout(() => {
      nextSignal();
      scheduleRotation();
    }, rotateMs);
  };

  const renderPauseState = () => {
    if (!(pauseButton instanceof HTMLButtonElement)) return;
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseButton.textContent = paused ? 'Start rotation' : 'Pause rotation';
  };

  nextButton?.addEventListener('click', () => {
    nextSignal({ announce: true });
    scheduleRotation();
  });

  pauseButton?.addEventListener('click', () => {
    paused = !paused;
    renderPauseState();
    if (status) status.textContent = paused ? 'Studio signal rotation paused.' : 'Studio signal rotation started.';
    scheduleRotation();
  });

  document.addEventListener('visibilitychange', scheduleRotation);
  refillQueue();
  renderPauseState();
  scheduleRotation();
}

const promptState = {
  feeling: 'quiet',
  movement: 'fold',
  material: 'cotton',
};

const promptLines = {
  quiet: 'Quiet enough to {movement}; held in {material}.',
  bold: 'Bold enough to {movement}; marked in {material}.',
  tender: 'Tender enough to {movement}; remembered in {material}.',
};

const movementWords = {
  fold: 'fold',
  drift: 'drift',
  hold: 'hold',
};

const promptOptions = {
  feeling: ['quiet', 'bold', 'tender'],
  movement: ['fold', 'drift', 'hold'],
  material: ['cotton', 'metal', 'paper'],
};

const renderPrompt = () => {
  const line = promptLines[promptState.feeling]
    .replace('{movement}', movementWords[promptState.movement])
    .replace('{material}', promptState.material);
  const output = document.querySelector('[data-prompt-output] strong');
  if (output) output.textContent = line;

  for (const [name, value] of Object.entries(promptState)) {
    const hiddenInput = document.querySelector(`input[name="${name}"]`);
    if (hiddenInput) hiddenInput.value = value;
    document.querySelectorAll(`button[data-choice="${name}"]`).forEach((choiceButton) => {
      choiceButton.setAttribute('aria-pressed', String(choiceButton.dataset.value === value));
    });
  }

  const actionStatus = document.querySelector('[data-prompt-action-status]');
  if (actionStatus) actionStatus.textContent = '';
};

document.querySelector('[data-randomize-verse]')?.addEventListener('click', () => {
  const previousVerse = JSON.stringify(promptState);
  do {
    for (const [name, values] of Object.entries(promptOptions)) {
      promptState[name] = values[Math.floor(Math.random() * values.length)];
    }
  } while (JSON.stringify(promptState) === previousVerse);

  renderPrompt();
  const actionStatus = document.querySelector('[data-prompt-action-status]');
  if (actionStatus) actionStatus.textContent = 'A new verse has been composed.';
});

const getVerseLine = () => document.querySelector('[data-prompt-output] strong')?.textContent?.trim() || 'A verse in progress.';
const getVerseText = () => `${getVerseLine()} — VERSE, a CREOVA imprint · https://verse.creova.one`;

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

const copyVerse = async () => {
  const actionStatus = document.querySelector('[data-prompt-action-status]');
  try {
    const text = getVerseText();
    const copied = copyWithSelection(text);
    if (!copied && navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    if (!copied && !navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    if (actionStatus) actionStatus.textContent = 'Your verse is copied and ready to share.';
  } catch {
    if (actionStatus) actionStatus.textContent = 'Copy was unavailable. Select the verse above to save it.';
  }
};

document.querySelector('[data-copy-verse]')?.addEventListener('click', copyVerse);

document.querySelector('[data-share-verse]')?.addEventListener('click', async () => {
  const actionStatus = document.querySelector('[data-prompt-action-status]');
  if (!navigator.share) {
    await copyVerse();
    return;
  }

  try {
    await navigator.share({ title: 'My VERSE', text: `${getVerseLine()} — VERSE, a CREOVA imprint`, url: 'https://verse.creova.one' });
    if (actionStatus) actionStatus.textContent = 'Your verse is ready for the world.';
  } catch (error) {
    if (error.name !== 'AbortError' && actionStatus) actionStatus.textContent = 'Sharing was unavailable. Try copying your verse instead.';
  }
});

document.querySelector('[data-prompt-lab]')?.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('button[data-choice]');
  if (!(button instanceof HTMLButtonElement)) return;

  const choice = button.dataset.choice;
  const value = button.dataset.value;
  if (!choice || !value || !(choice in promptState)) return;

  promptState[choice] = value;
  document.querySelectorAll(`button[data-choice="${choice}"]`).forEach((choiceButton) => {
    choiceButton.setAttribute('aria-pressed', String(choiceButton === button));
  });
  renderPrompt();
});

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
    renderPrompt();
    if (formStatus) formStatus.textContent = 'Thank you. Your interest is registered; no order or reservation has been created. Your verse remains available above to copy or share.';
  } catch (error) {
    if (formStatus) formStatus.textContent = `${error.message} Please try again or email support@creova.one.`;
  } finally {
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
  }
});
