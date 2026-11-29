export function renderNote(note) {
  const container = document.createElement('article');
  container.className = 'note-item';

  const label = document.createElement('label');
  const textarea = document.createElement('textarea');

  textarea.id = `note-${note.id}`;
  textarea.value = note.content;
  textarea.readOnly = true;
  textarea.rows = 4;

  label.htmlFor = textarea.id;
  label.textContent = 'Note';

  container.append(label, textarea);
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
