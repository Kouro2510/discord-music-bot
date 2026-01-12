import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { TrackMetadata } from '@/common/types/track.types';
import { extractVideoId } from '@/common/utils/youtube.utils';

@Injectable()
export class YoutubeService {
    private readonly logger = new Logger(YoutubeService.name);

    /**
     * Fetch YouTube video metadata using noembed.com API
     * Same approach as music-room-client
     */
    async fetchMetadata(url: string): Promise<TrackMetadata | null> {
        try {
            const videoId = extractVideoId(url);

            if (!videoId) {
                this.logger.warn(`Invalid YouTube URL: ${url}`);
                return null;
            }

            // Use noembed.com for metadata (free, no-CORS)
            const response = await axios.get(
                `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`,
                { timeout: 5000 }
            );

            const data = response.data;

            if (data.error) {
                this.logger.warn(`YouTube video not found or unavailable: ${videoId}`);
                return null;
            }

            return {
                title: data.title || 'Unknown Title',
                thumbnail: data.thumbnail_url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                videoId,
                url: `https://www.youtube.com/watch?v=${videoId}`
            };
        } catch (error) {
            this.logger.error(`Failed to fetch metadata for ${url}:`, error.message);

            // Fallback: return basic info with video ID
            const videoId = extractVideoId(url);
            if (videoId) {
                return {
                    title: `Video ${videoId}`,
                    thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                    videoId,
                    url: `https://www.youtube.com/watch?v=${videoId}`
                };
            }

            return null;
        }
    }
}
