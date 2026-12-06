const output = document.getElementById('visitorDetails');

async function loadVisitorIp() {
  if (!output) {
    throw new Error('Visitor details textbox was not found.');
  }

  try {
    const response = await fetch('/kx38e_notes/api/visitordetails');

    if (!response.ok) {
      throw new Error(`Could not load visitor IP (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (typeof data.ip !== 'string') {
      throw new Error('The server returned an invalid visitor IP.');
    }

    output.value = data.ip;
  } catch (error) {
    console.error('Could not load visitor IP:', error);
    if (output) output.value = 'Could not load visitor IP.';
  }
}

loadVisitorIp();
