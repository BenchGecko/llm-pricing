# LLM API Pricing

**What every AI model costs, in one JSON file. Updated every day.**

![Last Updated](https://img.shields.io/badge/last_updated-2026--12--26-brightgreen)
![Models](https://img.shields.io/badge/models-481-blue)
![License](https://img.shields.io/badge/license-MIT-green)

One price per model, and the file says who charges it: the maker of the model when it sells it, otherwise one named host that stays the same. The same prices are on [benchgecko.ai/pricing](https://benchgecko.ai/pricing).

## The best models and their prices

<!-- table -->
| Model | Maker | Input ($/1M tokens) | Output ($/1M tokens) | Sold by | Context |
|---|---|--:|--:|---|--:|
| [GPT-6.3 Astra](https://benchgecko.ai/model/gpt-6-3-astra) | OpenAI | $8.00 | $40.00 | OpenAI | 1.1M |
| [Claude Opus 5.6](https://benchgecko.ai/model/claude-opus-5-6) | Anthropic | $4.00 | $20.00 | Anthropic | 1M |
| [Claude Fable 5.2](https://benchgecko.ai/model/claude-fable-5-2) | Anthropic | $8.00 | $40.00 | Anthropic | 1M |
| [GPT-5.5 Pro](https://benchgecko.ai/model/gpt-5-5-pro) | OpenAI | $30.00 | $180.00 | OpenAI | 1.1M |
| [Gemini 4 Neon](https://benchgecko.ai/model/gemini-4-neon) | Google DeepMind | $3.00 | $15.00 | Google AI Studio | 1M |
| [GPT-6 Astra](https://benchgecko.ai/model/gpt-6-astra) | OpenAI | $10.00 | $50.00 | OpenAI | 1.1M |
| [Claude Sonnet 5.6](https://benchgecko.ai/model/claude-sonnet-5-6) | Anthropic | $2.00 | $10.00 | Anthropic | 1M |
| [Gemini Helium](https://benchgecko.ai/model/gemini-helium) | Google DeepMind | $1.50 | $7.50 | Google AI Studio | 1M |
| [Gemini 4 Carbon](https://benchgecko.ai/model/gemini-4-carbon) | Google DeepMind | $4.00 | $20.00 | Google AI Studio | 1M |
| [GPT-6.2 Astra](https://benchgecko.ai/model/gpt-6-2-astra) | OpenAI | $8.00 | $40.00 | OpenAI | 1.1M |
| [Claude Opus 5.5](https://benchgecko.ai/model/claude-opus-5-5) | Anthropic | $4.00 | $20.00 | Anthropic | 1M |
| [Claude Opus 5](https://benchgecko.ai/model/claude-opus-5) | Anthropic | $5.00 | $25.00 | Anthropic | 1M |
| [GPT-6.1 Sol](https://benchgecko.ai/model/gpt-6-1-sol) | OpenAI | $2.00 | $10.00 | OpenAI | 1.1M |
| [GPT-6.2 Sol](https://benchgecko.ai/model/gpt-6-2-sol) | OpenAI | $2.00 | $10.00 | OpenAI | 1.1M |
| [GPT-5.4 Pro](https://benchgecko.ai/model/gpt-5-4-pro) | OpenAI | $30.00 | $180.00 | OpenAI | 1.1M |
| [Claude Fable 5.1](https://benchgecko.ai/model/claude-fable-5-1) | Anthropic | $10.00 | $50.00 | Anthropic | 1M |
| [Claude Fable 5](https://benchgecko.ai/model/claude-fable-5) | Anthropic | $10.00 | $50.00 | Anthropic | 1M |
| [Claude Sonnet 5.5](https://benchgecko.ai/model/claude-sonnet-5-5) | Anthropic | $2.00 | $10.00 | Anthropic | 1M |
| [Gemini 4 Hydrogen](https://benchgecko.ai/model/gemini-4-hydrogen) | Google DeepMind | $1.50 | $7.50 | Google AI Studio | 1M |
<!-- /table -->

The full list is in [`pricing.json`](pricing.json).

## Use it

```bash
curl -sL https://raw.githubusercontent.com/BenchGecko/llm-pricing/main/pricing.json
```

```js
const res = await fetch('https://raw.githubusercontent.com/BenchGecko/llm-pricing/main/pricing.json');
const { models } = await res.json();

// The cheapest models that read 100,000 tokens or more
const cheap = models
  .filter(m => !m.is_free && m.context_window >= 100000)
  .sort((a, b) => a.input_per_million - b.input_per_million)
  .slice(0, 5);
```

```python
import requests

data = requests.get("https://raw.githubusercontent.com/BenchGecko/llm-pricing/main/pricing.json").json()

# Cost of 1M input and 100K output tokens
for m in data["models"]:
    if m["provider"] == "OpenAI":
        print(m["name"], round(m["input_per_million"] + m["output_per_million"] * 0.1, 2))
```

Or ask the API directly, no key needed: [`https://benchgecko.ai/api/v1/pricing`](https://benchgecko.ai/api/v1/pricing).

## Fields

| Field | Meaning |
|---|---|
| `id` | OpenRouter model id, for example `openai/gpt-4o` |
| `name`, `provider` | Name of the model and its maker |
| `input_per_million`, `output_per_million` | US dollars per 1 million tokens |
| `seller` | Who charges this price, `null` when OpenRouter prints a price and names no host |
| `context_window`, `max_output` | Tokens the model can read and write, `null` when unknown |
| `is_free` | Both prices are zero |
| `modalities` | What the model accepts: text, image, audio, video, file |
| `type` | `chat` or `embedding` |
| `url` | Page with the scores and every other seller |

[`pricing-by-provider.json`](pricing-by-provider.json) holds the same rows grouped by maker.

## Where the prices come from

BenchGecko reads the offers of every host once a day. Hosts with cheaper hours are read at the full price, and flex, batch and priority prices are left out. Before December 25, 2026 this file copied the list price of OpenRouter, which can be the promotion of a single host: some prices were far too low. If you use an older copy, please update it.

## License

MIT. A link to [benchgecko.ai](https://benchgecko.ai) is appreciated.
