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

const renderPrompt = () => {
  const line = promptLines[promptState.feeling]
    .replace('{movement}', movementWords[promptState.movement])
    .replace('{material}', promptState.material);
  const output = document.querySelector('[data-prompt-output] strong');
  if (output) output.textContent = line;

  for (const [name, value] of Object.entries(promptState)) {
    const hiddenInput = document.querySelector(`input[name="${name}"]`);
    if (hiddenInput) hiddenInput.value = value;
  }

  const actionStatus = document.querySelector('[data-prompt-action-status]');
  if (actionStatus) actionStatus.textContent = '';
};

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
