'use client';

import { useCallback, useMemo, useState } from 'react';

type Result = {
  url: string;
  finalUrl: string;
  status: number | null;
  responseTimeMs: number | null;
  title?: string;
  metaDescription?: string;
  language?: string;
  headings: { h1: string[]; h2: string[]; h3: string[] };
  links: Array<{ text: string; href: string; external: boolean }>;
  images: Array<{ alt: string; src: string }>;
  meta: Record<string, string>;
  openGraph: Record<string, string>;
  twitter: Record<string, string>;
  wordCount: number;
  topWords: Array<{ word: string; count: number }>;
  technologies: string[];
  error?: string;
};

export default function HomePage() {
  const [url, setUrl] = useState('https://seed-tars.com/');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const res = await fetch('/api/research', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Request failed');
        setResult(data);
      } catch (err: any) {
        setError(err?.message || 'Unexpected error');
      } finally {
        setLoading(false);
      }
    },
    [url]
  );

  const badges = useMemo(() => {
    const arr: Array<{ label: string; kind: 'ok' | 'warn' | 'info' }> = [];
    if (result?.status != null) arr.push({ label: `HTTP ${result.status}`, kind: 'info' });
    if (result?.responseTimeMs != null) arr.push({ label: `${result.responseTimeMs} ms`, kind: 'info' });
    if (result?.language) arr.push({ label: `lang: ${result.language}`, kind: 'ok' });
    if (result?.wordCount != null) arr.push({ label: `${result.wordCount} words`, kind: 'info' });
    if (result?.technologies?.length) arr.push({ label: `${result.technologies.length} tech`, kind: 'info' });
    return arr;
  }, [result]);

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: 16 }}>
        <h1 className="title">Website Research</h1>
        <p className="subtitle">Fetches and analyzes public metadata, structure, links, and signals.</p>
        <form className="form" onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Enter a URL (e.g., https://example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            inputMode="url"
          />
          <button className="button" type="submit" disabled={loading}>
            {loading ? 'Analyzing?' : 'Research'}
          </button>
        </form>
        {!!badges.length && (
          <div style={{ marginTop: 6 }}>
            {badges.map((b, i) => (
              <span className="pill" key={i}>
                {b.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="card" style={{ borderColor: '#5b1e2a', background: '#1a0f14' }}>
          <div className="section-title">Error</div>
          <div>{error}</div>
        </div>
      )}

      {result && (
        <div className="grid">
          <div className="col-8">
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Overview</div>
              <div style={{ marginBottom: 8 }}>
                <strong>Title:</strong> {result.title || '?'}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Description:</strong> {result.metaDescription || '?'}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Final URL:</strong> <a href={result.finalUrl} target="_blank" rel="noreferrer">{result.finalUrl}</a>
              </div>
              {!!result.technologies?.length && (
                <div style={{ marginTop: 8 }}>
                  <div className="section-title">Detected Technologies</div>
                  {result.technologies.map((t, i) => (
                    <span className="pill" key={i}>{t}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Headings</div>
              <div style={{ marginBottom: 12 }}>
                <strong>H1</strong>
                <ul className="list">
                  {result.headings.h1.length ? result.headings.h1.map((v, i) => <li key={`h1-${i}`}>{v}</li>) : <li>?</li>}
                </ul>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>H2</strong>
                <ul className="list">
                  {result.headings.h2.length ? result.headings.h2.map((v, i) => <li key={`h2-${i}`}>{v}</li>) : <li>?</li>}
                </ul>
              </div>
              <div>
                <strong>H3</strong>
                <ul className="list">
                  {result.headings.h3.length ? result.headings.h3.map((v, i) => <li key={`h3-${i}`}>{v}</li>) : <li>?</li>}
                </ul>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Top Words</div>
              {result.topWords.length ? (
                <div className="code">
                  {result.topWords.map((tw) => `${tw.word}: ${tw.count}`).join('\n')}
                </div>
              ) : (
                <div>?</div>
              )}
            </div>
          </div>

          <div className="col-4">
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Open Graph</div>
              <div className="code">
                {Object.keys(result.openGraph).length
                  ? JSON.stringify(result.openGraph, null, 2)
                  : '?'}
              </div>
            </div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Twitter Cards</div>
              <div className="code">
                {Object.keys(result.twitter).length
                  ? JSON.stringify(result.twitter, null, 2)
                  : '?'}
              </div>
            </div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Links</div>
              <ul className="list">
                {result.links.length
                  ? result.links.slice(0, 40).map((l, i) => (
                      <li key={i}>
                        <a href={l.href} target="_blank" rel="noreferrer">
                          {l.text || l.href}
                        </a>
                        {l.external ? ' ?' : ''}
                      </li>
                    ))
                  : <li>?</li>}
              </ul>
            </div>
            <div className="card">
              <div className="section-title">Meta</div>
              <div className="code">
                {Object.keys(result.meta).length
                  ? JSON.stringify(result.meta, null, 2)
                  : '?'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

