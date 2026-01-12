import { Injectable, Logger } from '@nestjs/common';
import { ChatInputCommandInteraction, GuildMember, EmbedBuilder, Message } from 'discord.js';
import { MusicService } from '@/music/music.service';
import { isValidYouTubeUrl } from '@/common/utils/youtube.utils';

@Injectable()
export class PlayCommand {
    private readonly logger = new Logger(PlayCommand.name);

    constructor(private readonly musicService: MusicService) { }

    async execute(interaction: ChatInputCommandInteraction): Promise<void> {
        const url = interaction.options.getString('url', true);

        // Ensure member is a GuildMember (not APIInteractionGuildMember)
        if (!(interaction.member instanceof GuildMember)) {
            await interaction.reply({
                content: '❌ Command must be used in a server!',
                ephemeral: true,
            });
            return;
        }

        const member = interaction.member;

        // Check if user is in a voice channel
        if (!member.voice.channel) {
            await interaction.reply({
                content: '❌ Bạn cần vào voice channel trước!',
                ephemeral: true,
            });
            return;
        }

        // Validate YouTube URL
        if (!isValidYouTubeUrl(url)) {
            await interaction.reply({
                content: '❌ URL YouTube không hợp lệ!',
                ephemeral: true,
            });
            return;
        }

        await interaction.deferReply();

        try {
            await this.executePlay(
                interaction.guildId!,
                interaction.user.id,
                interaction.user.username,
                url,
                member.voice.channel,
                async (content) => await interaction.editReply(content),
            );
        } catch (error) {
            this.logger.error('Error executing play command:', error);
            await interaction.editReply('❌ Có lỗi xảy ra khi phát nhạc!');
        }
    }

    async executeFromMessage(message: Message, args: string[]): Promise<void> {
        // Check if message is from a guild
        if (!message.guild || !message.member) {
            await message.reply('❌ Command must be used in a server!');
            return;
        }

        const member = message.member;

        // Check if user is in a voice channel
        if (!member.voice.channel) {
            await message.reply('❌ Bạn cần vào voice channel trước!');
            return;
        }

        // Check if URL is provided
        if (args.length === 0) {
            await message.reply('❌ Vui lòng cung cấp URL YouTube!\n**Cách dùng:** `b!p <YouTube URL>`');
            return;
        }

        const url = args[0];

        // Validate YouTube URL
        if (!isValidYouTubeUrl(url)) {
            await message.reply('❌ URL YouTube không hợp lệ!');
            return;
        }

        // Send typing indicator
        if ('sendTyping' in message.channel) {
            await (message.channel as any).sendTyping();
        }

        try {
            await this.executePlay(
                message.guildId!,
                message.author.id,
                message.author.username,
                url,
                member.voice.channel,
                async (content) => await message.reply(content),
            );
        } catch (error) {
            this.logger.error('Error executing play command from message:', error);
            await message.reply('❌ Có lỗi xảy ra khi phát nhạc!');
        }
    }

    private async executePlay(
        guildId: string,
        userId: string,
        username: string,
        url: string,
        voiceChannel: any,
        replyFn: (content: any) => Promise<any>,
    ): Promise<void> {
        // Join voice channel
        await this.musicService.joinChannel(voiceChannel);

        // Add track to queue
        const track = await this.musicService.addTrack(guildId, url, userId, username);

        if (!track) {
            await replyFn('❌ Không thể lấy thông tin video. Vui lòng thử lại!');
            return;
        }

        const queue = this.musicService.getGuildQueue(guildId);

        // Create embed response
        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('🎵 Đã thêm vào hàng đợi')
            .setDescription(`**[${track.title}](${track.url})**`)
            .setThumbnail(track.thumbnail)
            .addFields(
                { name: 'Thêm bởi', value: track.requestedByUsername, inline: true },
                { name: 'Vị trí', value: `#${queue.tracks.length}`, inline: true },
            )
            .setTimestamp();

        await replyFn({ embeds: [embed] });

        // Start playing if nothing is currently playing
        if (!queue.isPlaying) {
            await this.musicService.play(guildId);
        }
    }

    static get definition() {
        return {
            name: 'play',
            description: 'Phát nhạc từ YouTube',
            options: [
                {
                    name: 'url',
                    type: 3, // STRING
                    description: 'YouTube URL',
                    required: true,
                },
            ],
        };
    }
}
