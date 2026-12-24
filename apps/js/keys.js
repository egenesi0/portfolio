// Keyboard shortcuts. Ignored while typing in a field, and with Ctrl, Cmd or Alt held.
//   g then h / p / a / n / c   go to home, projects, about, now, contacts
//   j / k                      move through the project list (home and projects)
//   enter                      open the focused project
//   l                          switch language
//   t                          switch theme
//   ?                          show or hide the key list
(function () {
  const help = document.getElementById('kbd-help');
  const helpButton = document.getElementById('kbd-open');
  const GO = { h: 'gh', p: 'gp', a: 'ga', n: 'gn', c: 'gc' };
  let waitingForG = false;
  let timer = null;

  function isTyping(e) {
    const t = e.target;
    return t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  }
  function toggleHelp() {
    if (!help) return;
    if (help.open) help.close(); else help.showModal();
  }
  function switchLanguage() {
    const other = document.querySelector('.statusline__lang [data-lang][aria-pressed="false"]');
    if (other) other.click();
  }
  function switchTheme() {
    const btn = document.getElementById('theme');
    // A key press has no pointer, so the circle reveal starts from the middle of the screen.
    if (btn) btn.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: innerWidth / 2, clientY: innerHeight / 2 }));
  }
  const rows = () => Array.from(document.querySelectorAll('.app-row, .track'));

  if (helpButton) helpButton.addEventListener('click', toggleHelp);

  document.addEventListener('keydown', (e) => {
    if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;

    if (waitingForG) {
      waitingForG = false;
      clearTimeout(timer);
      const link = GO[e.key] && document.querySelector('.statusline a[data-key="' + GO[e.key] + '"]');
      if (link) { e.preventDefault(); link.click(); }
      return;
    }
    if (e.key === 'g') {
      e.preventDefault();
      waitingForG = true;
      timer = setTimeout(() => { waitingForG = false; }, 1000);
      return;
    }
    if (e.key === '?') { e.preventDefault(); toggleHelp(); return; }
    if (e.key === 'l') { e.preventDefault(); switchLanguage(); return; }
    if (e.key === 't') { e.preventDefault(); switchTheme(); return; }

    if (e.key === 'j' || e.key === 'k') {
      const list = rows();
      if (!list.length) return;
      const i = list.indexOf(document.activeElement);
      let next;
      if (i === -1) next = e.key === 'j' ? 0 : list.length - 1;
      else next = e.key === 'j' ? Math.min(list.length - 1, i + 1) : Math.max(0, i - 1);
      e.preventDefault();
      list[next].focus();
    }
  });
})();
