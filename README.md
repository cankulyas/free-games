![Free Games](assets/banner.svg)

![Node](https://img.shields.io/badge/node-%E2%89%A522.18-339933) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6) ![License](https://img.shields.io/badge/license-MIT-blue)

**Never miss a free game.** A self-hosted Discord bot that announces free PC games on Epic Games and Steam.

[English](#english) · [Türkçe](#türkçe)

## English

### Features
- Automatic announcements, checked every 30 minutes
- Image, original price (USD), countdown and claim button
- Per-server channel, language (EN/TR) and optional role ping
- Never posts the same giveaway twice in a channel

### Commands
| Command | Description | Permission |
|---|---|---|
| `/setup channel [language] [role]` | Start announcements | Manage Server |
| `/free` | Current free games (up to 5, only you see them) | Everyone |
| `/stop` | Stop announcements | Manage Server |

### Setup
1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications) and copy the bot token.
2. Invite it with the `bot` and `applications.commands` scopes. Permissions: View Channels, Send Messages, Embed Links, Mention Everyone (only if the ping role is not mentionable).
3. Run with Node.js 22.18+:
```bash
cp .env.example .env   # set DISCORD_TOKEN
npm install
npm start
npm test
```
Docker: `docker build -t free-games . && docker run -d --env-file .env -v free-games:/data free-games`

The bot works only while the process is running. Keep your token private.

## Türkçe

**Bedava oyunu kaçırma.** Epic Games ve Steam'de bedava olan PC oyunlarını Discord sunucuna duyuran bot.

### Özellikler
- 30 dakikada bir kontrol eder, otomatik duyurur
- Görsel, normal fiyat (USD), geri sayım ve "Oyunu al" düğmesi
- Sunucuya özel kanal, dil (TR/EN) ve isteğe bağlı rol etiketi
- Aynı oyunu aynı kanala iki kez atmaz

### Komutlar
`/setup` duyuruları başlatır, `/free` güncel oyunları gösterir, `/stop` durdurur.

### Kurulum
Developer Portal'da uygulama oluştur, botu `bot` ve `applications.commands` kapsamlarıyla davet et, `.env` dosyasına token'ı yaz, `npm install` ve `npm start` çalıştır. Bot yalnızca program çalışırken çalışır.

## Credits / Kaynak
Giveaway data: [GamerPower.com](https://www.gamerpower.com). Not affiliated with Epic Games, Valve or Discord.

## Author / Geliştirici
- GitHub: [@cankulyas](https://github.com/cankulyas)
- Discord: @cankulyas
