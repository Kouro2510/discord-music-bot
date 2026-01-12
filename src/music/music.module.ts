import { Module } from '@nestjs/common';
import { MusicService } from './music.service';
import { YoutubeService } from './youtube.service';

@Module({
    providers: [MusicService, YoutubeService],
    exports: [MusicService, YoutubeService],
})
export class MusicModule { }
