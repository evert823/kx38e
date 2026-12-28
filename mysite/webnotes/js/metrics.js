const output = document.getElementById('metrics');

async function loadMetrics() {
  if (!output) {
    console.error('Metrics textbox was not found.');
    return;
  }

  try {
    const response = await fetch('/kx38e_notes/api/metrics', {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Could not load metrics (HTTP ${response.status}).`);
    }

    const data = await response.json();
    output.value = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Could not load metrics:', error);
    output.value = error instanceof Error
      ? `Could not load metrics: ${error.message}`
      : 'Could not load metrics.';
  }
}

loadMetrics();
