export interface Track {
    title: string;
    url: string;
    videoId: string;
    thumbnail: string;
    requestedBy: string;
    requestedByUsername: string;
}

export interface TrackMetadata {
    title: string;
    thumbnail: string;
    videoId: string;
    url: string;
}

export interface GuildQueue {
    guildId: string;
    tracks: Track[];
    currentTrack: Track | null;
    isPlaying: boolean;
}
