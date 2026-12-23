import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from './middleware';

describe('middleware', () => {
  it('redirects uppercase citizen identifiers to lowercase with a permanent redirect', () => {
    const request = new NextRequest('https://metarang.com/fa/citizens/HM-123');
    const response = middleware(request);

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://metarang.com/fa/citizens/hm-123');
  });

  it('does not redirect an already lowercase citizen identifier', () => {
    const request = new NextRequest('https://metarang.com/fa/citizens/hm-123');
    const response = middleware(request);

    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('does not redirect unrelated paths', () => {
    const request = new NextRequest('https://metarang.com/en/articles/example');
    const response = middleware(request);

    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('returns a real 404 for an unknown level tab', () => {
    const url = 'https://metarang.com/en/levels/citizen/governor-baguette/%7B%22fbx%22%7D';
    expect(middleware(new NextRequest(url)).status).toBe(404);
  });

  it.each(['general-info', 'licenses', 'gem', 'gift', 'prize'])('passes the %s level tab through', (tab) => {
    const url = `https://metarang.com/fa/levels/citizen/governor-baguette/${tab}`;
    expect(middleware(new NextRequest(url)).headers.get('x-middleware-next')).toBe('1');
  });

  it.each(['wallet', 'summary', 'buildings', 'referral'])('lowercases the identifier on the %s tab', (tab) => {
    const response = middleware(new NextRequest(`https://metarang.com/fa/citizens/HM-123/${tab}`));

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(`https://metarang.com/fa/citizens/hm-123/${tab}`);
  });
});
