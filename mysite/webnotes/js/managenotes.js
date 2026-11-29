export function renderNote(note) {
  const container = document.createElement('article');
  container.className = 'note-item';

  const header = document.createElement('div');
  header.className = 'note-header';

  const label = document.createElement('label');
  const textarea = document.createElement('textarea');
  const copyButton = document.createElement('button');
  const copyStatus = document.createElement('span');

  textarea.id = `note-${note.id}`;
  textarea.value = note.content;
  textarea.readOnly = true;
  textarea.rows = 4;

  label.htmlFor = textarea.id;
  label.textContent = 'Note';

  copyButton.type = 'button';
  copyButton.className = 'copy-note-button';
  copyButton.setAttribute('aria-label', 'Copy note');
  copyButton.title = 'Copy note';

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');

  const iconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  iconPath.setAttribute('d', 'M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3M5 8h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z');
  icon.append(iconPath);
  copyButton.append(icon);

  copyStatus.className = 'copy-status';
  copyStatus.setAttribute('aria-live', 'polite');

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(textarea.value);
      copyStatus.textContent = 'Copied.';
    } catch (error) {
      console.error('Could not copy note:', error);
      copyStatus.textContent = 'Copy failed. Check clipboard access.';
    }
  });

  header.append(label, copyButton);
  container.append(header, textarea, copyStatus);
  return container;
}

export async function loadNotes(notesContainer) {
  const response = await fetch('/kx38e_notes/api/fetchexistingnotes', {
    method: 'POST',
    credentials: 'include',
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.detail || `Could not load notes (${response.status}).`);
  }

  if (!data || !Array.isArray(data.existing_notes) || typeof data.count !== 'number') {
    throw new Error('Unexpected response when loading notes.');
  }

  notesContainer.replaceChildren(...data.existing_notes.map(renderNote));
  return data.count;
}
