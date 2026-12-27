import { decryptText, encryptText } from './note-crypto.js';
export function renderNote(note) {
  const container = document.createElement('article');
  container.className = 'note-item';
  container.dataset.noteId = String(note.id);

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

  // Encryption button BEGIN
  const encryptionButton = document.createElement('button');
  encryptionButton.type = 'button';
  encryptionButton.className = 'add-encryption-button';
  encryptionButton.setAttribute('aria-label', 'Add encryption');
  encryptionButton.title = 'Add encryption';
  const encryptionIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  encryptionIcon.setAttribute('viewBox', '0 0 24 24');
  encryptionIcon.setAttribute('aria-hidden', 'true');
  const encryptionPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  encryptionPath.setAttribute(
    'd',
    'M14 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z M13 13l8 8m-4-4 2-2m-5-1 2-2',
  );
  encryptionIcon.append(encryptionPath);
  encryptionButton.append(encryptionIcon);
  encryptionButton.setAttribute('aria-haspopup', 'dialog');

  const encryptionDialog = document.createElement('dialog');
  encryptionDialog.className = 'note-encryption-dialog';
  encryptionDialog.dataset.noteId = String(note.id);
  encryptionDialog.setAttribute('aria-labelledby', `encryption-title-${note.id}`);

  const dialogTitle = document.createElement('h3');
  dialogTitle.id = `encryption-title-${note.id}`;
  dialogTitle.textContent = 'Note encryption';

  const noteIdDisplay = document.createElement('p');
  noteIdDisplay.className = 'note-encryption-note-id';
  noteIdDisplay.textContent = `Note ID: ${note.id}`;

  const keyRow = document.createElement('div');
  keyRow.className = 'note-encryption-key-row';

  const keyLabel = document.createElement('label');
  keyLabel.className = 'note-encryption-key-label';
  keyLabel.htmlFor = `encryption-key-${note.id}`;
  keyLabel.textContent = 'Encryption key';

  const keyInputWrapper = document.createElement('div');
  keyInputWrapper.className = 'note-encryption-input-wrapper';

  const keyInput = document.createElement('input');
  keyInput.id = `encryption-key-${note.id}`;

  //keyInput.type = 'password'; --> triggers browser key manager
  keyInput.type = 'text';
  keyInput.autocomplete = 'off';
  keyInput.spellcheck = false;

  const keyVisibilityButton = document.createElement('button');
  keyVisibilityButton.type = 'button';
  keyVisibilityButton.className = 'note-encryption-visibility-button';
  keyVisibilityButton.setAttribute('aria-label', 'Show encryption key');
  keyVisibilityButton.setAttribute('aria-pressed', 'false');
  keyVisibilityButton.title = 'Show encryption key';

  const eyeIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  eyeIcon.setAttribute('viewBox', '0 0 24 24');
  eyeIcon.setAttribute('aria-hidden', 'true');

  const eyePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const openEyePath =
    'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z';
  const crossedEyePath =
    'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7ZM4 4l16 16';

  eyePath.setAttribute('d', openEyePath);
  eyeIcon.append(eyePath);
  keyVisibilityButton.append(eyeIcon);

  let keyVisible = false;
  keyVisibilityButton.addEventListener('click', () => {
    keyVisible = !keyVisible;
    const actionLabel = keyVisible ? 'Hide' : 'Show';

    keyInput.classList.toggle('is-visible', keyVisible);
    keyVisibilityButton.setAttribute('aria-label', `${actionLabel} encryption key`);
    keyVisibilityButton.setAttribute('aria-pressed', String(keyVisible));
    keyVisibilityButton.title = `${actionLabel} encryption key`;
    eyePath.setAttribute('d', keyVisible ? crossedEyePath : openEyePath);
  });

  keyInputWrapper.append(keyInput, keyVisibilityButton);
  keyRow.append(keyLabel, keyInputWrapper);

  const encryptionStatus = document.createElement('span');
  encryptionStatus.textContent = '';
  encryptionStatus.className = 'copy-status';
  encryptionStatus.setAttribute('role', 'status');
  encryptionStatus.setAttribute('aria-live', 'polite');

  const dialogActions = document.createElement('div');
  dialogActions.className = 'note-encryption-dialog-actions';

  const encryptButton = document.createElement('button');
  encryptButton.type = 'button';
  encryptButton.textContent = 'Encrypt';

  const decryptButton = document.createElement('button');
  decryptButton.type = 'button';
  decryptButton.textContent = 'Decrypt';

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.textContent = 'Cancel';
  cancelButton.addEventListener('click', () => encryptionDialog.close());

  let cryptoOperationInProgress = false;

  encryptionDialog.addEventListener('cancel', event => {
    if (cryptoOperationInProgress) {
      event.preventDefault();
    }
  });

  async function runNoteCrypto(operation, action) {
    cryptoOperationInProgress = true;
    encryptButton.disabled = true;
    decryptButton.disabled = true;
    cancelButton.disabled = true;
    keyInput.disabled = true;
    keyVisibilityButton.disabled = true;
    encryptionStatus.textContent = '';

    try {
      const transformedText = await operation(textarea.value, keyInput.value);
      textarea.value = transformedText;
      noteActionStatus.textContent =
        `Note ${action === 'encrypt' ? 'encrypted' : 'decrypted'}. Click Save to store the change.`;
      encryptionDialog.close();
    } catch (error) {
      console.error(`Could not ${action} note:`, error);
      encryptionStatus.textContent =
        error instanceof Error ? error.message : `Could not ${action} note.`;
    } finally {
      cryptoOperationInProgress = false;
      encryptButton.disabled = false;
      decryptButton.disabled = false;
      cancelButton.disabled = false;
      keyInput.disabled = false;
      keyVisibilityButton.disabled = false;
    }
  }

  encryptButton.addEventListener('click', async () => {
    await runNoteCrypto(encryptText, 'encrypt');
  });

  decryptButton.addEventListener('click', async () => {
    await runNoteCrypto(decryptText, 'decrypt');
  });

  dialogActions.append(encryptButton, decryptButton, cancelButton);
  encryptionDialog.append(
    dialogTitle,
    noteIdDisplay,
    keyRow,
    encryptionStatus,
    dialogActions,
  );

  encryptionButton.addEventListener('click', () => {
    encryptionDialog.showModal();
    keyInput.focus();
  });
  // Encryption button END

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

  actions.append(copyButton, saveButton, encryptionButton, deleteButton);
  header.append(label, actions);
  container.append(header, textarea, noteActionStatus, encryptionDialog);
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
