import { ApiError, apiRequest } from './client'

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('apiRequest', () => {
  it('sends JSON with the bearer token and returns the parsed body', async () => {
    const fetchMock = mockFetch(200, { events: [] })

    const result = await apiRequest('/api/events', { method: 'POST', body: { a: 1 }, token: 'abc' })

    expect(result).toEqual({ events: [] })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/events')
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ a: 1 }))
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json', Authorization: 'Bearer abc' })
  })

  it("throws an ApiError carrying the server's message and status", async () => {
    mockFetch(409, { error: 'This booking is already cancelled' })

    const error = (await apiRequest('/api/bookings/1/cancel', { method: 'POST' }).catch((e) => e)) as ApiError

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(409)
    expect(error.message).toBe('This booking is already cancelled')
  })

  it('returns undefined for 204 No Content', async () => {
    mockFetch(204, null)
    await expect(apiRequest('/api/events/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})
