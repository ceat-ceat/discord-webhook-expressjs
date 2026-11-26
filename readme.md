# Expressjs Discord Webhook Proxy

This opens on port `4922`. It supports all methods and Content-Types and is not ratelimited.

## Prerequisites:
- Bun
- pm2

## Installation:

Clone this repo, then `npm i` or `bun i`, and run using `pm2 start pm2.config.js`

## How to Use:

You just have to change the Discord webhook URL to look like this:

discord.com/api/webhooks/[CHANNEL_ID]/[TOKEN] -> YourHostName/[CHANNEL_ID]/[TOKEN]

### Example:

discord.com/api/webhooks/49872394723945/blablablabla -> example.com/49872394723945/blablablabla
