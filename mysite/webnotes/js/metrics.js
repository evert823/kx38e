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
      const errorData = await response.json().catch(() => null);
      const message = typeof errorData?.detail === 'string'
        ? errorData.detail
        : `Could not load metrics (HTTP ${response.status}).`;

      throw new Error(message);
    }

    const data = await response.json();
    output.value = JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Could not load metrics:', error);
    output.value = error instanceof Error
      ? error.message
      : 'Could not load metrics.';
  }
}

loadMetrics();
