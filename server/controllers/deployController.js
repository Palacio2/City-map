const WEBHOOK_TIMEOUT_MS = 15_000;

// Deploy webhook proxy: keeps DEPLOY_WEBHOOK_URL server-side only.
export const triggerDeploy = async (req, res) => {
    const webhookUrl = process.env.DEPLOY_WEBHOOK_URL;
    if (!webhookUrl) {
        return res.status(500).json({ error: 'DEPLOY_WEBHOOK_URL is not configured on the server.' });
    }
    try {
        const response = await fetch(webhookUrl, { method: 'POST', signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS) });
        if (!response.ok) {
            return res.status(502).json({ error: `Deploy webhook returned ${response.status}` });
        }
        res.json({ success: true });
    } catch {
        res.status(502).json({ error: 'Failed to trigger deploy webhook.' });
    }
};
