import { Injectable, Logger } from '@nestjs/common';
import {
    AudioPlayer,
    AudioPlayerStatus,
    createAudioPlayer,
    createAudioResource,
    joinVoiceChannel,
    VoiceConnection,
    VoiceConnectionStatus,
    entersState,
    AudioResource,
} from '@discordjs/voice';
import { VoiceBasedChannel } from 'discord.js';
import ytdl from 'ytdl-core';
import { Track, GuildQueue } from '@/common/types/track.types';
import { YoutubeService } from './youtube.service';

@Injectable()
export class MusicService {
    private readonly logger = new Logger(MusicService.name);
    private readonly queues = new Map<string, GuildQueue>();
    private readonly connections = new Map<string, VoiceConnection>();
    private readonly players = new Map<string, AudioPlayer>();

    constructor(private readonly youtubeService: YoutubeService) { }

    /**
     * Get or create queue for a guild
     */
    private getQueue(guildId: string): GuildQueue {
        if (!this.queues.has(guildId)) {
            this.queues.set(guildId, {
                guildId,
                tracks: [],
                currentTrack: null,
                isPlaying: false,
            });
        }
        return this.queues.get(guildId)!;
    }

    /**
     * Join voice channel
     */
    async joinChannel(channel: VoiceBasedChannel): Promise<VoiceConnection> {
        const guildId = channel.guild.id;

        // Return existing connection if already in channel
        if (this.connections.has(guildId)) {
            const connection = this.connections.get(guildId)!;
            if (connection.state.status !== VoiceConnectionStatus.Destroyed) {
                return connection;
            }
        }

        const connection = joinVoiceChannel({
            channelId: channel.id,
            guildId: channel.guild.id,
            adapterCreator: channel.guild.voiceAdapterCreator as any,
        });

        this.connections.set(guildId, connection);

        // Handle disconnection
        connection.on(VoiceConnectionStatus.Disconnected, async () => {
            try {
                await Promise.race([
                    entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
                    entersState(connection, VoiceConnectionStatus.Connecting, 5_000),
                ]);
            } catch (error) {
                connection.destroy();
                this.connections.delete(guildId);
                this.logger.log(`Disconnected from voice channel in guild ${guildId}`);
            }
        });

        return connection;
    }

    /**
     * Add track to queue
     */
    async addTrack(
        guildId: string,
        url: string,
        userId: string,
        username: string,
    ): Promise<Track | null> {
        const metadata = await this.youtubeService.fetchMetadata(url);

        if (!metadata) {
            return null;
        }

        const track: Track = {
            ...metadata,
            requestedBy: userId,
            requestedByUsername: username,
        };

        const queue = this.getQueue(guildId);
        queue.tracks.push(track);

        this.logger.log(`Added track "${track.title}" to queue in guild ${guildId}`);

        return track;
    }

    /**
     * Play next track in queue
     */
    async play(guildId: string): Promise<void> {
        const queue = this.getQueue(guildId);
        const connection = this.connections.get(guildId);

        if (!connection) {
            this.logger.warn(`No voice connection for guild ${guildId}`);
            return;
        }

        if (queue.tracks.length === 0) {
            queue.isPlaying = false;
            queue.currentTrack = null;
            this.logger.log(`Queue empty for guild ${guildId}`);
            return;
        }

        const track = queue.tracks[0];
        queue.currentTrack = track;
        queue.isPlaying = true;

        this.logger.log(`Playing "${track.title}" in guild ${guildId}`);

        try {
            // Create audio stream using ytdl-core
            const stream = ytdl(track.url, {
                filter: 'audioonly',
                quality: 'highestaudio',
                highWaterMark: 1 << 25,
            });

            const resource = createAudioResource(stream);

            // Get or create audio player
            let player = this.players.get(guildId);
            if (!player) {
                player = createAudioPlayer();
                this.players.set(guildId, player);

                // Handle player events
                player.on(AudioPlayerStatus.Idle, () => {
                    this.logger.log(`Track finished in guild ${guildId}`);
                    queue.tracks.shift(); // Remove finished track
                    this.play(guildId); // Play next
                });

                player.on('error', (error) => {
                    this.logger.error(`Audio player error in guild ${guildId}:`, error);
                    queue.tracks.shift();
                    this.play(guildId);
                });

                connection.subscribe(player);
            }

            player.play(resource);
        } catch (error) {
            this.logger.error(`Failed to play track in guild ${guildId}:`, error);
            queue.tracks.shift();
            this.play(guildId);
        }
    }

    /**
     * Skip current track
     */
    skip(guildId: string): boolean {
        const player = this.players.get(guildId);
        if (player) {
            player.stop();
            return true;
        }
        return false;
    }

    /**
     * Get current queue
     */
    getGuildQueue(guildId: string): GuildQueue {
        return this.getQueue(guildId);
    }

    /**
     * Leave voice channel and clear queue
     */
    leave(guildId: string): void {
        const connection = this.connections.get(guildId);
        const player = this.players.get(guildId);

        if (player) {
            player.stop();
            this.players.delete(guildId);
        }

        if (connection) {
            connection.destroy();
            this.connections.delete(guildId);
        }

        this.queues.delete(guildId);
        this.logger.log(`Left voice channel in guild ${guildId}`);
    }

    /**
     * Pause playback
     */
    pause(guildId: string): boolean {
        const player = this.players.get(guildId);
        if (player) {
            return player.pause();
        }
        return false;
    }

    /**
     * Resume playback
     */
    resume(guildId: string): boolean {
        const player = this.players.get(guildId);
        if (player) {
            return player.unpause();
        }
        return false;
    }
}
