// Writes pricing.json, pricing-by-provider.json and the table of README.md.
//
// Prices: BenchGecko, the price of ONE named seller per model (its maker when it sells the model, else one
// host that stays the same). Until December 2026 this file copied the list price of OpenRouter, which is the
// quote of whichever host OpenRouter prints first: Kimi K3 read $0.19 while its maker charged $3.
// Context, output limit and modalities: the public model list of OpenRouter.
import { readFileSync, writeFileSync } from 'node:fs';

const get = async url => {
  const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
};

const [prices, router, top] = await Promise.all([
  get('https://benchgecko.ai/api/v1/pricing'),
  get('https://openrouter.ai/api/v1/models'),
  get('https://benchgecko.ai/api/v1/models?limit=20'),
]);
const info = new Map(router.data.map(m => [m.id, m]));

const models = prices.data
  .filter(m => m.input != null && m.output != null)
  .map(m => {
    const o = info.get(m.openrouter_id);
    return {
      id: m.openrouter_id ?? `${m.provider_slug}/${m.slug}`,
      name: m.name,
      provider: m.provider,
      input_per_million: m.input,
      output_per_million: m.output,
      seller: m.seller,
      context_window: m.context ?? o?.context_length ?? null,
      max_output: o?.top_provider?.max_completion_tokens ?? null,
      is_free: m.input === 0 && m.output === 0,
      modalities: o?.architecture?.input_modalities ?? ['text'],
      type: o?.architecture?.output_modalities?.includes('embeddings') ? 'embedding' : 'chat',
      url: m.url,
    };
  })
  .sort((a, b) => a.provider.localeCompare(b.provider) || a.name.localeCompare(b.name));

const before = JSON.parse(readFileSync('pricing.json', 'utf8')).models_count;
if (models.length < before * 0.6) throw new Error(`only ${models.length} models, ${before} before: nothing written`);

const day = String(prices.as_of ?? new Date().toISOString()).slice(0, 10);
writeFileSync('pricing.json', `${JSON.stringify({ last_updated: day, source: 'BenchGecko', models_count: models.length, url: 'https://benchgecko.ai/pricing', models }, null, 2)}\n`);
const by = {};
for (const m of models) (by[m.provider] ??= []).push(m);
writeFileSync('pricing-by-provider.json', `${JSON.stringify(by, null, 2)}\n`);

const usd = n => `$${n < 0.1 ? +n.toPrecision(2) : n.toFixed(2)}`;
const size = n => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}K`);
const priced = new Map(prices.data.map(m => [m.slug, m]));
const rows = top.data.map(t => priced.get(t.slug)).filter(m => m && m.input != null)
  .map(m => `| [${m.name}](${m.url}) | ${m.provider} | ${usd(m.input)} | ${usd(m.output)} | ${m.seller ?? ''} | ${m.context ? size(m.context) : ''} |`);
const table = ['| Model | Maker | Input ($/1M tokens) | Output ($/1M tokens) | Sold by | Context |', '|---|---|--:|--:|---|--:|', ...rows].join('\n');
const readme = readFileSync('README.md', 'utf8')
  .replace(/<!-- table -->[\s\S]*<!-- \/table -->/, `<!-- table -->\n${table}\n<!-- /table -->`)
  .replace(/last_updated-[\d-]*?-?brightgreen/, `last_updated-${day.replaceAll('-', '--')}-brightgreen`)
  .replace(/models-\d+-blue/, `models-${models.length}-blue`);
writeFileSync('README.md', readme);
console.log(`${models.length} models, prices of ${day}`);
