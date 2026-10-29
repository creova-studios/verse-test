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
};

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
    if (formStatus) formStatus.textContent = 'Thank you. Your interest is registered; no order or reservation has been created.';
  } catch (error) {
    if (formStatus) formStatus.textContent = `${error.message} Please try again or email support@creova.one.`;
  } finally {
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
  }
});
