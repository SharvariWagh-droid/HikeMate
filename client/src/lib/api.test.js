import { ApiError, apiFetch, toQueryString } from './api.js';

describe('toQueryString', () => {
  it('skips empty values and joins arrays with commas', () => {
    expect(toQueryString({ q: '', difficulty: ['Easy', 'Hard'], page: 2, region: undefined })).toBe(
      '?difficulty=Easy%2CHard&page=2',
    );
    expect(toQueryString({})).toBe('');
  });
});

describe('apiFetch', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns parsed JSON on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data: [1] }), { status: 200 }),
    );
    await expect(apiFetch('/trails')).resolves.toEqual({ data: [1] });
    expect(fetch).toHaveBeenCalledWith(
      '/api/v1/trails',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('turns the API error shape into an ApiError', async () => {
    const body = { error: { code: 'NOT_FOUND', message: 'Trail not found' } };
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(body), { status: 404 }),
    );
    const error = await apiFetch('/trails/nope').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'NOT_FOUND', message: 'Trail not found' });
  });

  it('reports a network failure clearly', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(apiFetch('/trails')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('returns null for 204 No Content', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    await expect(apiFetch('/hikes/1', { method: 'DELETE' })).resolves.toBeNull();
  });
});
