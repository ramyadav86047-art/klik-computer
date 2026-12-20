import { getLiveUpdateEmitter } from '@/lib/live-updates';

export const dynamic = 'force-dynamic';

export async function GET() {
  const emitter = getLiveUpdateEmitter();
  const encoder = new TextEncoder();

  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          // Stream closed
        }
      };

      send('connected', { ok: true });

      const onPublished = (payload: { version: number; publishedAt: string }) => {
        send('published', payload);
      };

      emitter.on('published', onPublished);

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          cleanup();
        }
      }, 25000);

      cleanup = () => {
        clearInterval(keepAlive);
        emitter.off('published', onPublished);
      };
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
