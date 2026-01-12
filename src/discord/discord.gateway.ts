import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Client, GatewayIntentBits, REST, Routes, Events, ChatInputCommandInteraction, Message } from 'discord.js';
import { parseCommand } from './utils/command-parser.util';
import { PlayCommand } from './commands/play.command';
import { SkipCommand } from './commands/skip.command';
import { QueueCommand } from './commands/queue.command';
import { NowPlayingCommand } from './commands/nowplaying.command';
import { LeaveCommand } from './commands/leave.command';
import { HelpCommand } from './commands/help.command';

@Injectable()
export class DiscordGateway implements OnModuleInit {
    private readonly logger = new Logger(DiscordGateway.name);
    private client: Client;
    private readonly commandPrefix: string;

    constructor(
        private readonly playCommand: PlayCommand,
        private readonly skipCommand: SkipCommand,
        private readonly queueCommand: QueueCommand,
        private readonly nowPlayingCommand: NowPlayingCommand,
        private readonly leaveCommand: LeaveCommand,
        private readonly helpCommand: HelpCommand,
    ) {
        this.commandPrefix = process.env.COMMAND_PREFIX || 'b!';

        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
            ],
        });
    }

    async onModuleInit() {
        await this.setupBot();
    }

    private async setupBot() {
        const token = process.env.DISCORD_TOKEN;
        const clientId = process.env.DISCORD_CLIENT_ID;

        if (!token || !clientId) {
            this.logger.error('Missing DISCORD_TOKEN or DISCORD_CLIENT_ID in environment variables');
            process.exit(1);
        }

        // Register event handlers
        this.client.once(Events.ClientReady, (client) => {
            this.logger.log(`✅ Discord bot is ready! Logged in as ${client.user.tag}`);
        });

        this.client.on(Events.InteractionCreate, async (interaction) => {
            if (!interaction.isChatInputCommand()) return;

            await this.handleCommand(interaction);
        });

        this.client.on(Events.MessageCreate, async (message) => {
            if (message.author.bot) return;
            if (!message.guild) return;

            await this.handleMessageCommand(message);
        });

        // Register slash commands
        await this.registerCommands(token, clientId);

        // Login to Discord
        await this.client.login(token);
    }

    private async registerCommands(token: string, clientId: string) {
        const commands = [
            PlayCommand.definition,
            SkipCommand.definition,
            QueueCommand.definition,
            NowPlayingCommand.definition,
            LeaveCommand.definition,
            HelpCommand.definition,
        ];

        const rest = new REST({ version: '10' }).setToken(token);

        try {
            this.logger.log('Started refreshing application (/) commands.');

            await rest.put(Routes.applicationCommands(clientId), { body: commands });

            this.logger.log('Successfully reloaded application (/) commands.');
        } catch (error) {
            this.logger.error('Error registering commands:', error);
        }
    }

    private async handleCommand(interaction: ChatInputCommandInteraction) {
        try {
            switch (interaction.commandName) {
                case 'play':
                    await this.playCommand.execute(interaction);
                    break;
                case 'skip':
                    await this.skipCommand.execute(interaction);
                    break;
                case 'queue':
                    await this.queueCommand.execute(interaction);
                    break;
                case 'nowplaying':
                    await this.nowPlayingCommand.execute(interaction);
                    break;
                case 'leave':
                    await this.leaveCommand.execute(interaction);
                    break;
                case 'help':
                    await this.helpCommand.execute(interaction);
                    break;
                default:
                    await interaction.reply({
                        content: '❌ Unknown command!',
                        ephemeral: true,
                    });
            }
        } catch (error) {
            this.logger.error(`Error handling command ${interaction.commandName}:`, error);

            const reply = {
                content: '❌ Có lỗi xảy ra khi xử lý lệnh!',
                ephemeral: true,
            };

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(reply);
            } else {
                await interaction.reply(reply);
            }
        }
    }

    private async handleMessageCommand(message: Message) {
        const parsed = parseCommand(message, this.commandPrefix);

        if (!parsed) return;

        try {
            switch (parsed.command) {
                case 'p':
                case 'play':
                    await this.playCommand.executeFromMessage(message, parsed.args);
                    break;
                case 's':
                case 'skip':
                    await this.skipCommand.executeFromMessage(message, parsed.args);
                    break;
                case 'q':
                case 'queue':
                    await this.queueCommand.executeFromMessage(message, parsed.args);
                    break;
                case 'np':
                case 'nowplaying':
                    await this.nowPlayingCommand.executeFromMessage(message, parsed.args);
                    break;
                case 'l':
                case 'leave':
                    await this.leaveCommand.executeFromMessage(message, parsed.args);
                    break;
                case 'h':
                case 'help':
                    await this.helpCommand.executeFromMessage(message, parsed.args);
                    break;
                default:
                    // Silently ignore unknown commands
                    break;
            }
        } catch (error) {
            this.logger.error(`Error handling message command ${parsed.command}:`, error);

            try {
                await message.reply('❌ Có lỗi xảy ra khi xử lý lệnh!');
            } catch (replyError) {
                this.logger.error('Failed to send error message:', replyError);
            }
        }
    }

    getClient(): Client {
        return this.client;
    }
}
