import { Injectable, Logger } from '@nestjs/common';
import { CommandInteraction, EmbedBuilder, Message } from 'discord.js';

@Injectable()
export class HelpCommand {
    private readonly logger = new Logger(HelpCommand.name);

    async execute(interaction: CommandInteraction): Promise<void> {
        await this.executeHelp(async (content) => await interaction.reply(content));
    }

    async executeFromMessage(message: Message, _args: string[]): Promise<void> {
        await this.executeHelp(async (content) => await message.reply(content));
    }

    private async executeHelp(replyFn: (content: any) => Promise<any>): Promise<void> {
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🎵 Discord Music Bot - Hướng dẫn')
            .setDescription('Bot phát nhạc YouTube với NestJS.\nHỗ trợ Slash Commands (/) và Message Commands (b!).')
            .addFields(
                {
                    name: '▶️ /play <url> | b!p <url>',
                    value: 'Phát nhạc từ YouTube URL',
                },
                {
                    name: '⏭️ /skip | b!skip',
                    value: 'Bỏ qua bài hát hiện tại',
                },
                {
                    name: '📜 /queue | b!queue',
                    value: 'Xem hàng đợi nhạc',
                },
                {
                    name: '🎵 /nowplaying | b!np',
                    value: 'Xem bài hát đang phát',
                },
                {
                    name: '👋 /leave | b!leave',
                    value: 'Bot rời khỏi voice channel',
                },
                {
                    name: '❓ /help | b!help',
                    value: 'Hiển thị hướng dẫn này',
                },
            )
            .setFooter({
                text: 'Powered by NestJS + Discord.js + ytdl-core',
            })
            .setTimestamp();

        await replyFn({ embeds: [embed] });
    }

    static get definition() {
        return {
            name: 'help',
            description: 'Hiển thị hướng dẫn sử dụng bot',
        };
    }
}
