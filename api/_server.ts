/**
 * Máy chủ HTTP nhỏ để chạy webhook VietQR trên VPS (Docker). Dùng lại đúng hàm của Vercel.
 * Tên bắt đầu bằng "_" để Vercel không biến file này thành một địa chỉ API.
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import vietqrWebhook from './vietqr-webhook';

const MAX_BODY_BYTES = 64 * 1024;

function send(res: ServerResponse, status: number, payload: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(payload));
}

/** null: nội dung quá lớn. */
async function readBody(req: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

const server = createServer(async (req, res) => {
  try {
    const path = (req.url ?? '').split('?')[0];
    if (path === '/api/health') return send(res, 200, { ok: true });
    if (path !== '/api/vietqr-webhook') return send(res, 404, { ok: false, error: 'Not found' });

    const raw = await readBody(req);
    if (raw === null) return send(res, 413, { ok: false, error: 'Payload too large' });
    let body: unknown = {};
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      return send(res, 400, { ok: false, error: 'Invalid JSON payload' });
    }
    if (typeof body !== 'object' || body === null) return send(res, 400, { ok: false, error: 'Invalid JSON payload' });

    let status = 200;
    const reply = {
      status(code: number) {
        status = code;
        return reply;
      },
      json: (payload: unknown) => send(res, status, payload),
    };
    await vietqrWebhook({ method: req.method, headers: req.headers, body: body as Record<string, unknown> }, reply);
  } catch (err) {
    // Trả 500 để SePay gửi lại; kích hoạt đơn đã chống trùng nên gửi lại an toàn.
    console.error('[api]', err);
    if (!res.headersSent) send(res, 500, { ok: false, error: 'Internal error' });
    else res.end();
  }
});

const port = Number(process.env.PORT || 8787);
server.listen(port, () => console.log(`[api] http://localhost:${port}`));
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.on(signal, () => server.close(() => process.exit(0)));
