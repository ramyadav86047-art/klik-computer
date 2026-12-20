import { EventEmitter } from 'events';

const globalForEmitter = globalThis as unknown as {
  __klikLiveEmitter?: EventEmitter;
};

export function getLiveUpdateEmitter(): EventEmitter {
  if (!globalForEmitter.__klikLiveEmitter) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(100);
    globalForEmitter.__klikLiveEmitter = emitter;
  }
  return globalForEmitter.__klikLiveEmitter;
}

export function broadcastContentPublished(version: number): void {
  getLiveUpdateEmitter().emit('published', {
    version,
    publishedAt: new Date().toISOString(),
  });
}
