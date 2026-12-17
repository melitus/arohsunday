/* The Say hello page: menu, message form, copy buttons, local time. */
(function () {
  const $ = (id) => document.getElementById(id);

  /* Navigation */
  const navToggle = $('navToggle');
  const navLinks = $('navLinks');
  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open);
    navToggle.textContent = open ? 'Close' : 'Menu';
  }
  navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenu(false);
      navToggle.focus();
    }
  });
  const markScroll = () => $('navbar').classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', markScroll, { passive: true });
  markScroll();

  /* Logo seal. crypto.subtle needs https or localhost. */
  if (window.Seal && window.crypto && crypto.subtle) {
    document.querySelectorAll('[data-seal]').forEach((el) => Seal.draw(el, el.dataset.seal));
  }

  /* Time in Montreal */
  function showTime() {
    const now = new Date();
    const time = now.toLocaleTimeString('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    $('localTime').textContent = `${time} now`;
  }
  showTime();
  setInterval(showTime, 15000);

  /* Copy buttons */
  async function copy(text, button) {
    const label = button.dataset.label || (button.dataset.label = button.textContent);
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    button.textContent = ok ? 'Copied' : 'Could not copy';
    setTimeout(() => { button.textContent = label; }, 2000);
    return ok;
  }
  const address = $('mailLink').textContent;
  $('copyEmail').addEventListener('click', (e) => copy(address, e.currentTarget));

  /* Form */
  const form = $('helloForm');
  const direct = /^https:/.test(form.action);
  const { name, email, subject, message } = form.elements;
  const sent = $('sent');
  const copyMessage = $('copyMessage');
  form.noValidate = true;
  if (direct) $('sendNote').textContent = 'Your details are only used to reply to you.';

  /* The example text in Subject and Message follows the chosen topic. */
  function showHints() {
    const { dataset } = form.querySelector('[name="topic"]:checked');
    subject.placeholder = dataset.subject;
    message.placeholder = dataset.message;
  }
  form.addEventListener('change', (e) => e.target.name === 'topic' && showHints());
  window.addEventListener('pageshow', showHints);

  $('askCall').addEventListener('click', () => {
    const ask = "I'd like to set up a call. These times work for me, in my time zone:\n";
    if (!message.value.includes(ask)) message.value = (message.value.trim() ? message.value.trim() + '\n\n' : '') + ask;
    message.focus();
    message.setSelectionRange(message.value.length, message.value.length);
  });

  const checks = [
    [name, () => name.value.trim(), 'Please add your name'],
    [email, () => email.value.trim() && email.validity.valid, 'Please add an email address I can reply to, like you@company.com'],
    [message, () => message.value.trim().length >= 10, 'Please write at least 10 characters'],
  ];
  function check([field, passes, text]) {
    const ok = Boolean(passes());
    const error = $(field.id + 'Error');
    error.hidden = ok;
    error.textContent = ok ? '' : text;
    if (ok) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', 'true');
    return ok;
  }
  checks.forEach((c) => c[0].addEventListener('input', () => c[0].hasAttribute('aria-invalid') && check(c)));

  const topic = () => form.elements.topic.value;
  const title = () => (subject.value.trim() ? `${topic()}: ${subject.value.trim()}` : `${topic()}, from ${name.value.trim()}`);
  const body = () => `${message.value.trim()}\n\n${name.value.trim()}\n${email.value.trim()}`;

  function say(text, bad) {
    sent.textContent = text;
    sent.classList.toggle('bad', Boolean(bad));
  }

  /* Windows drops mailto links over about 2,000 characters, so a long message is copied instead. */
  async function openEmail() {
    const link = (text) => `mailto:${address}?subject=${encodeURIComponent(title())}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    const long = link(body()).length > 1900;
    const copied = long && await copy(body(), copyMessage);
    const a = document.createElement('a');
    a.href = long ? link('(Paste your message here)') : link(body());
    a.click();
    copyMessage.hidden = false;
    if (long && !copied) say(`Your message is too long to pass to your email app. Select and copy it here, then send it to ${address}.`, true);
    else say(long
      ? `Your message is too long to pass to your email app, so it has been copied. Paste it into the new email and press send. If no email opened, send it to ${address}.`
      : `Your email app should be open with the message ready. Press send there to finish. If nothing opened, copy the message and send it to ${address}.`);
  }

  async function post() {
    const send = $('send');
    send.disabled = true;
    say('Sending…');
    try {
      const data = new FormData(form);
      data.set('subject', title());
      const reply = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!reply.ok) throw new Error(reply.status);
      form.reset();
      showHints();
      copyMessage.hidden = true;
      say('Your message is on its way. Thank you for writing.');
    } catch {
      copyMessage.hidden = false;
      say(`Your message was not sent. Try again, or copy it and send it to ${address}.`, true);
    }
    send.disabled = false;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const failed = checks.filter((c) => !check(c));
    if (failed.length) {
      say('');
      failed[0][0].focus();
      return;
    }
    if (direct) post();
    else openEmail();
  });
  copyMessage.addEventListener('click', () => copy(`${title()}\n\n${body()}`, copyMessage));
})();
