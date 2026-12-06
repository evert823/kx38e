const output = document.getElementById('visitorDetails');

async function loadVisitorDetails() {
  if (!output) {
    console.error('Visitor details textbox was not found.');
    return;
  }

  try {
    const response = await fetch('/kx38e_notes/api/visitordetails');

    if (!response.ok) {
      throw new Error(`Could not load visitor details (HTTP ${response.status}).`);
    }

    const data = await response.json();

    output.value = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Could not load visitor details:', error);
    output.value = 'Could not load visitor details.';
  }
}

loadVisitorDetails();
