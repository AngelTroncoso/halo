import type { Model } from '@/types';

export const AVAILABLE_MODELS: Model[] = [
  { id: 'openai/gpt-4o', callsign: 'ORACLE-4O', provider: 'OpenAI' },
  { id: 'openai/gpt-4o-mini', callsign: 'ORACLE-MINI', provider: 'OpenAI' },
  { id: 'anthropic/claude-3.5-sonnet', callsign: 'PROPHET-3.5', provider: 'Anthropic' },
  { id: 'anthropic/claude-3-haiku', callsign: 'PROPHET-HAIKU', provider: 'Anthropic' },
  { id: 'google/gemini-2.0-flash-001', callsign: 'SENTINEL-FLASH', provider: 'Google' },
  { id: 'google/gemini-2.5-pro-preview', callsign: 'SENTINEL-PRO', provider: 'Google' },
  { id: 'meta-llama/llama-3.1-70b-instruct', callsign: 'GHOST-70B', provider: 'Meta' },
  { id: 'meta-llama/llama-3.1-8b-instruct', callsign: 'GHOST-8B', provider: 'Meta' },
  { id: 'mistralai/mistral-large', callsign: 'WRAITH-LARGE', provider: 'Mistral' },
  { id: 'mistralai/mistral-7b-instruct', callsign: 'WRAITH-7B', provider: 'Mistral' },
  { id: 'deepseek/deepseek-r1', callsign: 'SPECTER-R1', provider: 'DeepSeek' },
  { id: 'cohere/command-r-plus', callsign: 'HUNTER-R+', provider: 'Cohere' },
  { id: 'nvidia/llama-3.1-nemotron-70b-instruct', callsign: 'NEMOTRON-70B', provider: 'NVIDIA' },
  { id: 'qwen/qwen-2.5-72b-instruct', callsign: 'QWEN-72B', provider: 'Qwen' },
];
