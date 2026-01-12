import { Message } from 'discord.js';

export interface ParsedCommand {
    command: string;
    args: string[];
}

/**
 * Parse a Discord message to extract command and arguments
 * @param message - Discord message object
 * @param prefix - Command prefix (e.g., "b!")
 * @returns Parsed command object or null if message is not a command
 */
export function parseCommand(message: Message, prefix: string): ParsedCommand | null {
    const content = message.content.trim();

    // Check if message starts with prefix (case insensitive)
    if (!content.toLowerCase().startsWith(prefix.toLowerCase())) {
        return null;
    }

    // Remove prefix and split into parts
    const withoutPrefix = content.slice(prefix.length).trim();

    if (!withoutPrefix) {
        return null;
    }

    const parts = withoutPrefix.split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    return {
        command,
        args,
    };
}
