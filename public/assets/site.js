const languageSwitch = document.querySelector('.language-switch');
const languageSummary = languageSwitch?.querySelector('summary');

if (languageSwitch && languageSummary) {
  document.addEventListener('click', event => {
    if (!languageSwitch.contains(event.target)) languageSwitch.open = false;
  });

  languageSwitch.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !languageSwitch.open) return;
    event.preventDefault();
    languageSwitch.open = false;
    languageSummary.focus();
  });

  for (const link of languageSwitch.querySelectorAll('[data-language]')) {
    link.addEventListener('click', () => {
      link.hash = window.location.hash;
    });
  }
}
