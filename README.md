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
3. Add `DISCORD_TOKEN` and `GROQ_API_KEY` in **Environment variables** (not in the code).
4. Deploy. Fadehost runs `npm start`.

## Discord Developer Portal setup

1. Create an application and a bot.
2. Copy the bot token into `DISCORD_TOKEN`.
3. Enable the **Message Content** intent on the Bot page.
4. Invite the bot to your server with the `bot` scope and permission to read and send messages.

## How to talk to it

- In a server, mention the bot: `@BotName hello`
- Or send a direct message to the bot.

## Notes

- The bot keeps the last 12 messages of each channel as memory.
- The bot follows the AI provider's rules. It is a normal chat bot.
