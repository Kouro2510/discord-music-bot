import { Message } from 'discord.js';

/**
 * Context for executing commands from Discord messages
 */
export interface MessageCommandContext {
    message: Message;
    args: string[];
    commandName: string;
}

/**
 * Interface for commands that support both slash and message execution
 */
export interface MessageCommandExecutor {
    executeFromMessage(message: Message, args: string[]): Promise<void>;
}
