'use strict';

const inputTypeButtons = document.querySelectorAll('.input-type-btn');
const dateInput = document.getElementById('date-input');
const timeInput = document.getElementById('time-input');
const daysInput = document.getElementById('days-input');
const hoursInput = document.getElementById('hours-input');
const minutesInput = document.getElementById('minutes-input');
const dateFields = document.getElementById('datetime-input');
const relativeFields = document.getElementById('relative-input');
const output = document.getElementById('timestamp-output');
const rowTemplate = document.getElementById('timestamp-row');

const formats = [
  { code: 'f', name: 'Short Date/Time' },
  { code: 'F', name: 'Long Date/Time' },
  { code: 'd', name: 'Short Date' },
  { code: 'D', name: 'Long Date' },
  { code: 't', name: 'Short Time' },
  { code: 'T', name: 'Long Time' },
  { code: 'R', name: 'Relative Time' }
];

inputTypeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    inputTypeButtons.forEach((control) => {
      control.setAttribute('aria-pressed', String(control === button));
    });

    dateFields.hidden = button.dataset.type !== 'datetime';
    relativeFields.hidden = !dateFields.hidden;
    generateTimestamps();
  });
});

dateInput.value = new Date().toISOString().split('T')[0];
[dateInput, timeInput, daysInput, hoursInput, minutesInput].forEach((input) => {
  input.addEventListener('input', generateTimestamps);
  input.addEventListener('change', generateTimestamps);
});
generateTimestamps();

function generateTimestamps() {
  output.replaceChildren();

  let timestamp;
  if (!dateFields.hidden) {
    if (!dateInput.value || !timeInput.value) {
      showMessage('Please enter a valid date and time.');
      return;
    }

    const dateTime = new Date(`${dateInput.value}T${timeInput.value}`);
    timestamp = Math.floor(dateTime.getTime() / 1000);
  } else {
    const days = parseInt(daysInput.value) || 0;
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;

    if (days === 0 && hours === 0 && minutes === 0) {
      showMessage('Please enter a valid relative time.');
      return;
    }

    const now = new Date();
    const futureTime = new Date(now.getTime() +
      (days * 24 * 60 * 60 * 1000) +
      (hours * 60 * 60 * 1000) +
      (minutes * 60 * 1000));

    timestamp = Math.floor(futureTime.getTime() / 1000);
  }

  formats.forEach((format) => {
    const timestampCode = `<t:${timestamp}:${format.code}>`;
    const item = rowTemplate.content.cloneNode(true);
    item.querySelector('.timestamp-name').textContent = format.name;
    item.querySelector('.timestamp-preview').textContent = getPreviewText(timestamp, format.code);

    const copyBtn = item.querySelector('.copy-btn');
    const copyLabel = copyBtn.querySelector('span');
    let copyTimer;
    copyBtn.dataset.code = timestampCode;
    copyBtn.setAttribute('aria-label', `Copy ${format.name} timestamp`);
    copyBtn.addEventListener('click', () => {
      copyLabel.textContent = copyToClipboard(timestampCode) ? 'Copied!' : 'Try again';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { copyLabel.textContent = 'Copy'; }, 2000);
    });

    output.appendChild(item);
  });
}

function showMessage(text) {
  const message = document.createElement('p');
  message.className = 'muted';
  message.textContent = text;
  output.appendChild(message);
}

function getPreviewText(timestamp, format) {
  // Discord renders the timestamp in each reader's locale and time zone.
  const date = new Date(timestamp * 1000);

  switch (format) {
    case 'f':
      return date.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    case 'F':
      return date.toLocaleString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    case 'd':
      return date.toLocaleDateString([], { year: 'numeric', month: '2-digit', day: '2-digit' });
    case 'D':
      return date.toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' });
    case 't':
      return date.toLocaleTimeString([], { hour: 'numeric', minute: 'numeric' });
    case 'T':
      return date.toLocaleTimeString([], { hour: 'numeric', minute: 'numeric', second: 'numeric' });
    case 'R': {
      const now = new Date();
      const diff = (timestamp * 1000) - now.getTime();
      const absDiff = Math.abs(diff);

      if (absDiff < 60000) return 'now';
      if (absDiff < 3600000) return `${Math.round(absDiff / 60000)} minutes ${diff > 0 ? 'from now' : 'ago'}`;
      if (absDiff < 86400000) return `${Math.round(absDiff / 3600000)} hours ${diff > 0 ? 'from now' : 'ago'}`;
      return `${Math.round(absDiff / 86400000)} days ${diff > 0 ? 'from now' : 'ago'}`;
    }
    default:
      return date.toLocaleString();
  }
}

function copyToClipboard(text) {
  const textarea = document.createElement('textarea');
  textarea.className = 'clipboard-source';
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  return copied;
}
