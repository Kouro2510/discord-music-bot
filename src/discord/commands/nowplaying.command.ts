import { Injectable, Logger } from '@nestjs/common';
import { CommandInteraction, EmbedBuilder, Message } from 'discord.js';
import { MusicService } from '@/music/music.service';

@Injectable()
export class NowPlayingCommand {
    private readonly logger = new Logger(NowPlayingCommand.name);

    constructor(private readonly musicService: MusicService) { }

    async execute(interaction: CommandInteraction): Promise<void> {
        await this.executeNowPlaying(interaction.guildId!, async (content) => await interaction.reply(content));
    }

    async executeFromMessage(message: Message, _args: string[]): Promise<void> {
        if (!message.guild) return;
        await this.executeNowPlaying(message.guild.id, async (content) => await message.reply(content));
    }

    private async executeNowPlaying(guildId: string, replyFn: (content: any) => Promise<any>): Promise<void> {
        const queue = this.musicService.getGuildQueue(guildId);

        if (!queue.currentTrack || !queue.isPlaying) {
            await replyFn({
                content: '❌ Không có bài hát nào đang phát!',
                ephemeral: true,
            });
            return;
        }

        const track = queue.currentTrack;

        const embed = new EmbedBuilder()
            .setColor('#9B59B6')
            .setTitle('🎵 Đang phát')
            .setDescription(`**[${track.title}](${track.url})**`)
            .setThumbnail(track.thumbnail)
            .addFields(
                { name: 'Thêm bởi', value: track.requestedByUsername, inline: true },
                { name: 'Tiếp theo', value: queue.tracks.length > 0 ? `${queue.tracks.length} bài` : 'Không có', inline: true },
            )
            .setTimestamp();

        await replyFn({ embeds: [embed] });
    }

    static get definition() {
        return {
            name: 'nowplaying',
            description: 'Xem bài hát đang phát',
        };
    }
}
