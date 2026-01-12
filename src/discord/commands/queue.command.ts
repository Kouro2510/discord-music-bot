import { Injectable, Logger } from '@nestjs/common';
import { CommandInteraction, EmbedBuilder, Message } from 'discord.js';
import { MusicService } from '@/music/music.service';

@Injectable()
export class QueueCommand {
    private readonly logger = new Logger(QueueCommand.name);

    constructor(private readonly musicService: MusicService) { }

    async execute(interaction: CommandInteraction): Promise<void> {
        await this.executeQueue(interaction.guildId!, async (content) => await interaction.reply(content));
    }

    async executeFromMessage(message: Message, _args: string[]): Promise<void> {
        if (!message.guild) return;
        await this.executeQueue(message.guild.id, async (content) => await message.reply(content));
    }

    private async executeQueue(guildId: string, replyFn: (content: any) => Promise<any>): Promise<void> {
        const queue = this.musicService.getGuildQueue(guildId);

        if (!queue.currentTrack && queue.tracks.length === 0) {
            await replyFn({
                content: '📭 Hàng đợi trống!',
                ephemeral: true,
            });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('📜 Hàng đợi nhạc')
            .setTimestamp();

        // Current track
        if (queue.currentTrack) {
            embed.addFields({
                name: '🎵 Đang phát',
                value: `**[${queue.currentTrack.title}](${queue.currentTrack.url})**\nThêm bởi: ${queue.currentTrack.requestedByUsername}`,
            });
        }

        // Upcoming tracks
        if (queue.tracks.length > 0) {
            const upcoming = queue.tracks
                .slice(0, 10) // Show first 10 tracks
                .map((track, index) => {
                    return `${index + 1}. **[${track.title}](${track.url})**\n   Thêm bởi: ${track.requestedByUsername}`;
                })
                .join('\n\n');

            embed.addFields({
                name: `⏭️ Tiếp theo (${queue.tracks.length} bài)`,
                value: upcoming,
            });

            if (queue.tracks.length > 10) {
                embed.setFooter({
                    text: `Và ${queue.tracks.length - 10} bài khác...`,
                });
            }
        }

        await replyFn({ embeds: [embed] });
    }

    static get definition() {
        return {
            name: 'queue',
            description: 'Xem hàng đợi nhạc',
        };
    }
}
