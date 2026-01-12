# Discord Music Bot

Bot Discord phát nhạc YouTube được xây dựng bằng NestJS, Discord.js, và ytdl-core.

## ✨ Tính năng

- 🎵 Phát nhạc từ YouTube URL
- 📜 Quản lý hàng đợi (queue)
- ⏭️ Skip, pause, resume
- 🎧 Voice channel integration
- 📊 Hiển thị thông tin bài hát với embed

## 📋 Yêu cầu

- Node.js >= 18
- FFmpeg (cài đặt: `brew install ffmpeg` trên macOS)
- Discord Bot Token

## 🚀 Cài đặt

1. **Cài dependencies:**
```bash
npm install
```

2. **Tạo Discord Bot:**
   - Truy cập [Discord Developer Portal](https://discord.com/developers/applications)
   - Tạo New Application
   - Vào tab "Bot" → Reset Token → Copy token
   - Bật Intents: `Guilds`, `GuildVoiceStates`, `GuildMessages`
   - Vào tab "OAuth2" → Copy Client ID

3. **Cấu hình environment:**
```bash
cp .env.example .env
```

Chỉnh sửa `.env`:
```env
DISCORD_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
```

4. **Invite bot vào server:**

Tạo invite URL với permissions sau:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=3165184&scope=bot%20applications.commands
```

Permissions cần thiết:
- Connect (Voice)
- Speak (Voice)
- Use Voice Activity
- Send Messages
- Use Slash Commands

## 🎮 Commands

| Command | Mô tả |
|---------|-------|
| `/play <url>` | Phát nhạc từ YouTube |
| `/skip` | Bỏ qua bài hiện tại |
| `/queue` | Xem hàng đợi |
| `/nowplaying` | Bài đang phát |
| `/leave` | Bot rời voice channel |
| `/help` | Hiển thị hướng dẫn |

## 🏃 Chạy bot

**Development mode:**
```bash
npm run start:dev
```

**Production build:**
```bash
npm run build
npm run start:prod
```

## 📁 Cấu trúc project

```
src/
├── main.ts                    # Entry point
├── app.module.ts              # Root module
├── discord/
│   ├── discord.module.ts      # Discord module
│   ├── discord.gateway.ts     # Bot events & commands
│   └── commands/              # Command handlers
│       ├── play.command.ts
│       ├── skip.command.ts
│       ├── queue.command.ts
│       ├── nowplaying.command.ts
│       ├── leave.command.ts
│       └── help.command.ts
├── music/
│   ├── music.module.ts
│   ├── music.service.ts       # Queue & playback
│   └── youtube.service.ts     # Metadata API
└── common/
    ├── types/
    │   └── track.types.ts
    └── utils/
        └── youtube.utils.ts
```

## 🛠️ Tech Stack

- **Framework:** NestJS
- **Discord:** Discord.js v14
- **Voice:** @discordjs/voice
- **Audio:** ytdl-core
- **YouTube API:** noembed.com (free, no API key)

## 📝 License

MIT
