import type { Model } from '@/types';

export const AVAILABLE_MODELS: Model[] = [
  // OpenAI
  { id: 'openai/gpt-4o',               callsign: 'ORACLE-4O',        provider: 'OpenAI' },
  { id: 'openai/gpt-4o-mini',          callsign: 'ORACLE-MINI',      provider: 'OpenAI' },
  // Anthropic
  { id: 'anthropic/claude-sonnet-4',   callsign: 'PROPHET-SONNET4',  provider: 'Anthropic' },
  { id: 'anthropic/claude-haiku-4',    callsign: 'PROPHET-HAIKU4',   provider: 'Anthropic' },
  // Google
  { id: 'google/gemini-2.5-pro-preview', callsign: 'SENTINEL-PRO',   provider: 'Google' },
  { id: 'google/gemini-2.5-flash',     callsign: 'SENTINEL-FLASH',   provider: 'Google' },
  { id: 'google/gemma-4-31b-it',       callsign: 'SENTINEL-GEMMA',   provider: 'Google' },
  { id: 'google/gemma-4-31b-it:free',          callsign: 'SENTINEL-FREE',    provider: 'Google' },
  { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', callsign: 'NEMOTRON-FREE',  provider: 'NVIDIA' },
  // Meta
  { id: 'meta-llama/llama-3.3-70b-instruct', callsign: 'GHOST-70B',  provider: 'Meta' },
  { id: 'meta-llama/llama-3.1-8b-instruct',  callsign: 'GHOST-8B',   provider: 'Meta' },
  // Mistral
  { id: 'mistralai/mistral-small-3.2-24b-instruct', callsign: 'WRAITH-SMALL', provider: 'Mistral' },
  { id: 'mistralai/mistral-nemo',      callsign: 'WRAITH-NEMO',      provider: 'Mistral' },
  // DeepSeek
  { id: 'deepseek/deepseek-r1',        callsign: 'SPECTER-R1',       provider: 'DeepSeek' },
  { id: 'deepseek/deepseek-chat-v3-0324', callsign: 'SPECTER-V3',    provider: 'DeepSeek' },
  // Others
  { id: 'qwen/qwen-2.5-72b-instruct',  callsign: 'QWEN-72B',         provider: 'Qwen' },
  { id: 'cohere/command-r-plus',       callsign: 'HUNTER-R+',        provider: 'Cohere' },
];
