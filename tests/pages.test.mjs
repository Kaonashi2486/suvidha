import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import next from 'next';

test('production pages', async (t) => {
  const app = next({ dev: false });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await app.close();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const path of ['/', '/pages/about', '/pages/contact', '/pages/donors', '/pages/events', '/pages/gallery']) {
    await t.test(path, async () => {
      const response = await fetch(base + path, { redirect: 'manual' });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.match(html, /<body[ >]/);
      assert.doesNotMatch(html, /NEXT_HTTP_ERROR_FALLBACK|id="__next_error__"/);
    });
  }
});
