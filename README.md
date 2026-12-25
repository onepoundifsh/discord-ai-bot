# Discord AI Bot

A Discord bot that answers with the Groq AI API. It replies when you mention it or DM it.

## Environment variables

Set these in your host (Fadehost):

| Name | Required | What it is |
| --- | --- | --- |
| `DISCORD_TOKEN` | Yes | Bot token from the Discord Developer Portal |
| `GROQ_API_KEY` | Yes | API key from https://console.groq.com/keys |
| `GROQ_MODEL` | No | Groq model name. Default: `openai/gpt-oss-120b` |

Do not put tokens or keys in this repo.

## Run on Fadehost

1. Push this repo to GitHub.
2. In Fadehost, create a bot, pick Node.js, and link this repo.
3. Add `DISCORD_TOKEN` and `GROQ_API_KEY` in **Environment variables**. Put the name in the name box and the value in the value box (for example name `GROQ_API_KEY`, value `gsk_...`).
4. Deploy. Fadehost runs `npm start`.

## Discord Developer Portal setup

1. Create an application and a bot.
2. Copy the bot token into `DISCORD_TOKEN`.
3. Enable the **Message Content** intent on the Bot page.
4. Invite the bot to your server with the `bot` scope and these permissions:
   - Send Messages
   - Read Message History (needed to read earlier messages)

## How to talk to it

- In a server, mention the bot: `@BotName hello`
- Or send a direct message to the bot.

## What it can do

- Reads the last 30 messages of the channel, including messages from other people and bots. It uses them as context.
- Remembers each user: it keeps up to 12 short notes about each user (name, personality, likes, things they asked) and their last 8 messages with the bot. It saves these notes to `memory.json`.
- Can search the web with DuckDuckGo when it needs current information or is not sure. It decides this on its own.
- Keeps answers under 2000 characters.

## Notes

- Web search needs no extra key. It uses DuckDuckGo.
- `memory.json` is created at runtime. If the host deletes it on redeploy, the memory starts fresh.
- The bot follows the AI provider's rules. It is a normal chat bot.
