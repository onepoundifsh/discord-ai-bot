const { Client, GatewayIntentBits, Partials } = require('discord.js');

function cleanEnv(value) {
  return (value || '').trim().replace(/^['\"]+|['\"]+$/g, '').trim();
}

const DISCORD_TOKEN = cleanEnv(process.env.DISCORD_TOKEN);
const GROQ_API_KEY = cleanEnv(process.env.GROQ_API_KEY);
const GROQ_MODEL = cleanEnv(process.env.GROQ_MODEL) || 'openai/gpt-oss-120b';
const MAX_HISTORY = 12;
const MAX_REPLY = 2000;

if (!DISCORD_TOKEN) {
  console.error('Missing DISCORD_TOKEN. Add it in your host settings.');
  process.exit(1);
}
if (!GROQ_API_KEY) {
  console.error('Missing GROQ_API_KEY. Add it in your host settings.');
  process.exit(1);
}

const SYSTEM_PROMPT =
  'You are a friendly Discord chat bot. Keep answers short and clear. Use plain text.';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

const histories = new Map();

function getHistory(id) {
  if (!histories.has(id)) histories.set(id, []);
  return histories.get(id);
}

function remember(id, role, content) {
  const h = getHistory(id);
  h.push({ role, content });
  while (h.length > MAX_HISTORY) h.shift();
}

async function askGroq(channelId, userText) {
  remember(channelId, 'user', userText);
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }, ...getHistory(channelId)];

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 600,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    const err = new Error(`Groq returned ${res.status}: ${body.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const reply = data?.choices?.[0]?.message?.content?.trim() || 'I had no answer for that.';
  remember(channelId, 'assistant', reply);
  return reply;
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
  console.log(`Groq model: ${GROQ_MODEL}`);
  console.log(`Groq key set: ${GROQ_API_KEY ? 'yes' : 'no'}`);
});

client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;
    if (!client.user) return;

    const inDM = message.channel.isDMBased?.() || message.channel.type === 1;
    const mentioned = message.mentions.users.has(client.user.id);
    if (!inDM && !mentioned) return;

    const text = message.content
      .replace(new RegExp(`<@!?${client.user.id}>`, 'g'), '')
      .trim();

    if (!text) {
      await message.reply('Hi. Ask me something.');
      return;
    }

    const key = `${message.channel.id}`;
    if (inDM) await message.channel.sendTyping().catch(() => {});
    else await message.channel.sendTyping().catch(() => {});

    const reply = await askGroq(key, text);
    await message.reply(reply.slice(0, MAX_REPLY));
  } catch (err) {
    console.error('Error handling message:', err.message);
    try {
      if (err.status === 429) {
        await message.reply('The AI is busy right now. Try again in a minute.');
      } else {
        const detail = (err.message || 'unknown error').replace(/\s+/g, ' ').slice(0, 180);
        await message.reply(`The AI is unavailable right now. Error: ${detail}`);
      }
    } catch {}
  }
});

client.login(DISCORD_TOKEN).catch((err) => {
  console.error('Login failed. Check DISCORD_TOKEN.', err.message);
  process.exit(1);
});
