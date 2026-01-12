import { Module } from '@nestjs/common';
import { DiscordGateway } from './discord.gateway';
import { MusicModule } from '@/music/music.module';
import { PlayCommand } from './commands/play.command';
import { SkipCommand } from './commands/skip.command';
import { QueueCommand } from './commands/queue.command';
import { NowPlayingCommand } from './commands/nowplaying.command';
import { LeaveCommand } from './commands/leave.command';
import { HelpCommand } from './commands/help.command';

@Module({
    imports: [MusicModule],
    providers: [
        DiscordGateway,
        PlayCommand,
        SkipCommand,
        QueueCommand,
        NowPlayingCommand,
        LeaveCommand,
        HelpCommand,
    ],
    exports: [DiscordGateway],
})
export class DiscordModule { }
