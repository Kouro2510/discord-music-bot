import { Injectable, Logger } from '@nestjs/common';
import { CommandInteraction, EmbedBuilder, Message } from 'discord.js';
import { MusicService } from '@/music/music.service';

@Injectable()
export class SkipCommand {
    private readonly logger = new Logger(SkipCommand.name);

    constructor(private readonly musicService: MusicService) { }

    async execute(interaction: CommandInteraction): Promise<void> {
        await this.executeSkip(interaction.guildId!, async (content) => await interaction.reply(content));
    }

    async executeFromMessage(message: Message, _args: string[]): Promise<void> {
        if (!message.guild) return;
        await this.executeSkip(message.guild.id, async (content) => await message.reply(content));
    }

    private async executeSkip(guildId: string, replyFn: (content: any) => Promise<any>): Promise<void> {
        const queue = this.musicService.getGuildQueue(guildId);

        if (!queue.isPlaying || !queue.currentTrack) {
            await replyFn({
                content: '❌ Không có bài hát nào đang phát!',
                ephemeral: true,
            });
            return;
        }

        const skipped = this.musicService.skip(guildId);

        if (skipped) {
            const embed = new EmbedBuilder()
                .setColor('#FFA500')
                .setTitle('⏭️ Đã skip')
                .setDescription(`Đã bỏ qua **${queue.currentTrack.title}**`)
                .setTimestamp();

            await replyFn({ embeds: [embed] });
        } else {
            await replyFn({
                content: '❌ Không thể skip bài hát!',
                ephemeral: true,
            });
        }
    }

    static get definition() {
        return {
            name: 'skip',
            description: 'Bỏ qua bài hát hiện tại',
        };
    }
}
