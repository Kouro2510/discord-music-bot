import { Module } from '@nestjs/common';
import { DiscordModule } from './discord/discord.module';
import { MusicModule } from './music/music.module';

@Module({
    imports: [DiscordModule, MusicModule],
})
export class AppModule { }
