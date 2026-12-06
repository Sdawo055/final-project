export async function POST() {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!webhookUrl) {
    return Response.json(
      { error: 'n8n webhook URL is not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source: 'vercel',
        action: 'manual-job-search',
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      return Response.json(
        { error: 'Could not trigger n8n workflow' },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      message: 'Job search workflow started',
    });
  } catch {
    return Response.json(
      { error: 'Could not connect to n8n' },
      { status: 502 }
    );
  }
}
