import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app, createAdmin } from './helpers.js';
import Media from '../models/Media.js';

// Cloudinary serves raw PDFs like this: an unnamed binary attachment.
const RAW_URL = 'https://res.cloudinary.com/demo-cloud/raw/upload/v1/portfolio/abc123';
const PDF_BYTES = Buffer.from('%PDF-1.4\n%test\n');

let realFetch;
beforeAll(async () => {
  const admin = await createAdmin({ email: 'files@test.local' });
  await Media.create({ url: RAW_URL, storageKey: 'raw:portfolio/abc123', provider: 'cloudinary', mimeType: 'application/pdf', size: PDF_BYTES.length, originalName: 'My CV.pdf', uploadedBy: admin._id });
  await Media.create({ url: '/uploads/2026/11/local.pdf', storageKey: '2026/11/local.pdf', provider: 'local', mimeType: 'application/pdf', size: 10, originalName: 'local.pdf', uploadedBy: admin._id });
  realFetch = globalThis.fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('GET /api/public/file (open uploaded PDFs in the browser)', () => {
  it('re-sends a Cloudinary raw PDF as an inline application/pdf', async () => {
    globalThis.fetch = vi.fn(async () => new Response(PDF_BYTES, { status: 200, headers: { 'content-type': 'application/octet-stream', 'content-length': String(PDF_BYTES.length) } }));
    const res = await request(app).get('/api/public/file').query({ url: RAW_URL }).buffer(true).parse((r, cb) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => cb(null, Buffer.concat(chunks)));
    });
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(res.headers['content-disposition']).toBe('inline; filename="My CV.pdf"');
    expect(res.body.equals(PDF_BYTES)).toBe(true);
    expect(globalThis.fetch).toHaveBeenCalledWith(RAW_URL, expect.anything());
  });

  it('only serves PDFs from the media library (no open proxy)', async () => {
    globalThis.fetch = vi.fn();
    const res = await request(app).get('/api/public/file').query({ url: 'https://res.cloudinary.com/other/raw/upload/v1/x' });
    expect(res.status).toBe(404);
    const internal = await request(app).get('/api/public/file').query({ url: 'http://169.254.169.254/latest/meta-data' });
    expect(internal.status).toBe(404);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('redirects local uploads to their normal address', async () => {
    const res = await request(app).get('/api/public/file').query({ url: '/uploads/2026/11/local.pdf' });
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/uploads/2026/11/local.pdf');
  });

  it('reports a friendly error when Cloudinary refuses the file', async () => {
    globalThis.fetch = vi.fn(async () => new Response('denied', { status: 401 }));
    const res = await request(app).get('/api/public/file').query({ url: RAW_URL });
    expect(res.status).toBe(502);
  });
});
