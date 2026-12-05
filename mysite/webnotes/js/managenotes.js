export function renderNote(note) {
  const container = document.createElement('article');
  container.className = 'note-item';

  const header = document.createElement('div');
  header.className = 'note-header';

  const label = document.createElement('label');
  const textarea = document.createElement('textarea');
  const copyButton = document.createElement('button');
  const noteActionStatus = document.createElement('span');

  textarea.id = `note-${note.id}`;
  textarea.value = note.content;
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

  noteActionStatus.className = 'copy-status';
  noteActionStatus.setAttribute('aria-live', 'polite');

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(textarea.value);
      noteActionStatus.textContent = 'Copied.';
    } catch (error) {
      console.error('Could not copy note:', error);
      noteActionStatus.textContent = 'Copy failed. Check clipboard access.';
    }
  });

  const actions = document.createElement('div');
  actions.className = 'note-actions';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-note-button';
  deleteButton.setAttribute('aria-label', 'Delete note');
  deleteButton.title = 'Delete note';

  const deleteIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  deleteIcon.setAttribute('viewBox', '0 0 24 24');
  deleteIcon.setAttribute('aria-hidden', 'true');

  const deletePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  deletePath.setAttribute('d', 'M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v7m4-7v7');
  deleteIcon.append(deletePath);
  deleteButton.append(deleteIcon);

  deleteButton.addEventListener('click', async () => {
    if (!window.confirm('Delete this note?')) return;

    deleteButton.disabled = true;

    try {
      const response = await fetch(
        `/kx38e_notes/api/notes/${encodeURIComponent(note.id)}`,
        { method: 'DELETE', credentials: 'include' },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.detail || `Could not delete note (${response.status}).`);
      }

      window.location.reload();
    } catch (error) {
      console.error('Could not delete note:', error);
      noteActionStatus.textContent = error.message;
      deleteButton.disabled = false;
    }
  });

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'save-note-button';
  saveButton.setAttribute('aria-label', 'Save note');
  saveButton.title = 'Save note';

  const saveIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  saveIcon.setAttribute('viewBox', '0 0 24 24');
  saveIcon.setAttribute('aria-hidden', 'true');

  const savePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  savePath.setAttribute(
    'd',
    'M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M7 3v6h10V3 M7 21v-8h10v8',
  );
  saveIcon.append(savePath);
  saveButton.append(saveIcon);

  saveButton.addEventListener('click', async () => {
    saveButton.disabled = true;

    try {
      const response = await fetch('/kx38e_notes/api/notes', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_note_id: note.id,
          modified_content: textarea.value,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.detail || `Could not save note (${response.status}).`);
      }

      noteActionStatus.textContent = 'Saved.';
    } catch (error) {
      console.error('Could not save note:', error);
      noteActionStatus.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  actions.append(copyButton, saveButton, deleteButton);
  header.append(label, actions);
  container.append(header, textarea, noteActionStatus);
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

  notesContainer.replaceChildren(
    ...data.existing_notes.map(note => renderNote(note)),
  );
  return data.count;
}
