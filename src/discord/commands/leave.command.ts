import { Injectable, Logger } from '@nestjs/common';
import { CommandInteraction, EmbedBuilder, Message } from 'discord.js';
import { MusicService } from '@/music/music.service';

@Injectable()
export class LeaveCommand {
    private readonly logger = new Logger(LeaveCommand.name);

    constructor(private readonly musicService: MusicService) { }

    async execute(interaction: CommandInteraction): Promise<void> {
        await this.executeLeave(interaction.guildId!, async (content) => await interaction.reply(content));
    }

    async executeFromMessage(message: Message, _args: string[]): Promise<void> {
        if (!message.guild) return;
        await this.executeLeave(message.guild.id, async (content) => await message.reply(content));
    }

    private async executeLeave(guildId: string, replyFn: (content: any) => Promise<any>): Promise<void> {
        const queue = this.musicService.getGuildQueue(guildId);

        if (!queue.isPlaying && !queue.currentTrack) {
            await replyFn({
                content: '❌ Bot không ở trong voice channel nào!',
                ephemeral: true,
            });
            return;
        }

        this.musicService.leave(guildId);

        const embed = new EmbedBuilder()
            .setColor('#E74C3C')
            .setTitle('👋 Tạm biệt!')
            .setDescription('Đã rời khỏi voice channel và xóa hàng đợi.')
            .setTimestamp();

        await replyFn({ embeds: [embed] });
    }

    static get definition() {
        return {
            name: 'leave',
            description: 'Bot rời khỏi voice channel',
        };
    }
}
