import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

test('camera tools return snapshots for client analysis and report failures', async (t) => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  let port;
  const devices = () => [
    { id: 1, name: 'Entrance', type: 'com.fibaro.ipCamera', roomID: 1, properties: { ip: `127.0.0.1:${port}`, jpgPath: '/snapshot' } },
    { id: 2, name: 'Broken', type: 'com.fibaro.ipCamera', roomID: 1, properties: { ip: `127.0.0.1:${port}`, jpgPath: '/invalid' } },
    { id: 3, name: 'Hidden', type: 'com.fibaro.ipCamera', roomID: 1, visible: false, properties: { ip: `127.0.0.1:${port}` } },
  ];
  const server = http.createServer((req, res) => {
    if (req.url === '/snapshot') {
      res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(jpeg);
    } else if (req.url === '/invalid') {
      res.writeHead(200, { 'Content-Type': 'text/html' }).end('not an image');
    } else {
      const data = req.url === '/api/devices' ? devices()
        : req.url === '/api/devices/1' ? devices()[0]
        : req.url === '/api/devices/2' ? devices()[1]
        : req.url === '/api/rooms' ? [{ id: 1, name: 'Room' }]
        : req.url === '/api/weather' ? { condition: 'Clear' }
        : null;
      res.writeHead(data ? 200 : 404, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  port = server.address().port;
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const client = new Client({ name: 'camera-test', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [process.env.MCP_SERVER_PATH || 'dist/index.js'],
    cwd: process.cwd(),
    env: { ...process.env, FIBARO_URL: `http://127.0.0.1:${port}`, FIBARO_USERNAME: 'test', FIBARO_PASSWORD: 'test' },
    stderr: 'pipe',
  });
  await client.connect(transport);
  t.after(() => client.close());

  const single = await client.callTool({ name: 'analyze_camera_snapshot', arguments: { device_id: 1, prompt: 'Check the entrance' } });
  assert.equal(single.isError, undefined);
  assert.match(single.content[0].text, /Check the entrance/);
  assert.deepEqual(single.content[1], { type: 'image', data: jpeg.toString('base64'), mimeType: 'image/jpeg' });
  assert.deepEqual(single.structuredContent.data, { deviceId: 1, deviceName: 'Entrance', status: 'SNAPSHOT_READY' });

  const invalid = await client.callTool({ name: 'analyze_camera_snapshot', arguments: { device_id: 2 } });
  assert.equal(invalid.isError, true);
  assert.equal(invalid.structuredContent.code, 'INVALID_SNAPSHOT');
  const legacy = await client.callTool({ name: 'analyze_camera_snapshot', arguments: { device_id: 1, model: 'llava' } });
  assert.equal(legacy.isError, true);
  assert.equal(legacy.structuredContent.code, 'UNSUPPORTED_MODEL');

  const home = await client.callTool({ name: 'get_home_status', arguments: {} });
  assert.equal(home.content.filter((part) => part.type === 'image').length, 1);
  assert.match(home.content[0].text, /1\/3/);
  assert.match(home.content[0].text, /INVALID_SNAPSHOT/);
  assert.match(home.content[0].text, /CAMERA_SKIPPED/);
  assert.equal(home.structuredContent.data.cameraSnapshots.find((entry) => entry.data.deviceId === 1).code, 'SNAPSHOT_READY');
  assert.equal(home.structuredContent.data.cameraSnapshots.find((entry) => entry.data.deviceId === 2).code, 'INVALID_SNAPSHOT');
  assert.equal(home.structuredContent.data.cameraAnalyses, undefined);
});
