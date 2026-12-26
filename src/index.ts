import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, Client, EmbedBuilder, Events, GatewayIntentBits,
  MessageFlags, PermissionFlagsBits, SlashCommandBuilder,
} from 'discord.js';
import type { ChatInputCommandInteraction } from 'discord.js';
import { fetchGames } from './games.ts';
import type { Game } from './games.ts';
import { texts } from './i18n.ts';
import type { Lang } from './i18n.ts';
import { Store } from './store.ts';

const token = process.env.DISCORD_TOKEN;
if (!token) throw new Error('DISCORD_TOKEN is missing. See .env.example');

const store = new Store(process.env.DATA_FILE ?? 'data.json');
const INTERVAL_MS = 30 * 60_000;
const ephemeral = MessageFlags.Ephemeral;
const P = PermissionFlagsBits;
const client = new Client({ intents: [GatewayIntentBits.Guilds], allowedMentions: { parse: [] } });

let cache: { at: number; games: Game[] } | undefined;
async function games(): Promise<Game[]> {
  if (!cache || Date.now() - cache.at > 5 * 60_000) cache = { at: Date.now(), games: await fetchGames() };
  return cache.games;
}

function message(game: Game, lang: Lang) {
  const t = texts(lang);
  const embed = new EmbedBuilder()
    .setColor(game.store === 'Steam' ? 0x1b9cd8 : 0x8b5cf6)
    .setTitle(`🎁 ${game.title}`)
    .setURL(game.url)
    .setDescription(game.description || null)
    .addFields(
      { name: t.price, value: game.worth ? `~~${game.worth}~~ **${t.free}**` : `**${t.free}**`, inline: true },
      { name: t.store, value: game.store, inline: true },
      { name: t.ends, value: game.ends ? `<t:${game.ends}:R>` : t.unknown, inline: true },
    )
    .setFooter({ text: 'Data: GamerPower.com' });
  if (game.image) embed.setImage(game.image);
  const link = new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel(t.claim).setURL(game.url);
  return { embeds: [embed], components: [new ActionRowBuilder<ButtonBuilder>().addComponents(link)] };
}

let running = false;
let again = false;
async function announce(): Promise<void> {
  if (running) { again = true; return; }
  running = true;
  try {
    const list = await games();
    for (const [guildId, guild] of Object.entries(store.guilds)) {
      try {
        const channel = await client.channels.fetch(guild.channelId);
        if (!channel?.isSendable()) continue;
        for (const game of list.filter((g) => !guild.sent.includes(g.id))) {
          // Stop if the guild changed settings or left while we were sending.
          if (store.guilds[guildId] !== guild) break;
          await channel.send({
            ...message(game, guild.lang),
            content: guild.roleId ? `<@&${guild.roleId}>` : undefined,
            allowedMentions: { roles: guild.roleId ? [guild.roleId] : [] },
          });
          guild.sent = [...guild.sent, game.id].slice(-200);
          store.save();
        }
      } catch (error) {
        console.error(`Guild ${guildId}:`, (error as Error).message);
      }
    }
  } catch (error) {
    console.error((error as Error).message); // retried on the next tick
  } finally {
    running = false;
    if (again) { again = false; void announce(); }
  }
}

const commands = [
  new SlashCommandBuilder().setName('setup').setDescription('Choose where free games are announced')
    .setDescriptionLocalization('tr', 'Bedava oyun duyuru kanalını seç')
    .setDefaultMemberPermissions(P.ManageGuild).setContexts(0)
    .addChannelOption((o) => o.setName('channel').setDescription('Channel / Kanal')
      .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true))
    .addStringOption((o) => o.setName('language').setDescription('Language / Dil')
      .addChoices({ name: 'English', value: 'en' }, { name: 'Türkçe', value: 'tr' }))
    .addRoleOption((o) => o.setName('role').setDescription('Role to ping / Etiketlenecek rol')),
  new SlashCommandBuilder().setName('free').setDescription('Show free games right now')
    .setDescriptionLocalization('tr', 'Şu anki bedava oyunları göster').setContexts(0),
  new SlashCommandBuilder().setName('stop').setDescription('Stop announcements')
    .setDescriptionLocalization('tr', 'Duyuruları durdur').setDefaultMemberPermissions(P.ManageGuild).setContexts(0),
];

async function onCommand(i: ChatInputCommandInteraction<'cached'>) {
  const t = texts(i.locale);
  if (i.commandName === 'free') {
    await i.deferReply({ flags: ephemeral });
    const list = await games();
    if (!list.length) return i.editReply(t.none);
    const messages = list.slice(0, 5).map((g) => message(g, i.locale.startsWith('tr') ? 'tr' : 'en'));
    await i.editReply(messages[0]!);
    for (const m of messages.slice(1)) await i.followUp({ ...m, flags: ephemeral });
    return;
  }
  if (!i.memberPermissions.has(P.ManageGuild)) return i.reply({ content: t.denied, flags: ephemeral });
  if (i.commandName === 'stop') {
    delete store.guilds[i.guildId];
    store.save();
    return i.reply({ content: t.stopped, flags: ephemeral });
  }
  const channel = i.options.getChannel('channel', true, [ChannelType.GuildText, ChannelType.GuildAnnouncement]);
  const me = await i.guild.members.fetchMe();
  if (!channel.permissionsFor(me).has([P.ViewChannel, P.SendMessages, P.EmbedLinks])) {
    return i.reply({ content: t.perms, flags: ephemeral });
  }
  const role = i.options.getRole('role');
  const old = store.guilds[i.guildId];
  store.guilds[i.guildId] = {
    channelId: channel.id,
    lang: (i.options.getString('language') ?? (i.guildLocale === 'tr' ? 'tr' : 'en')) as Lang,
    roleId: role && role.id !== i.guildId ? role.id : undefined,
    sent: old?.channelId === channel.id ? old.sent : [],
  };
  store.save();
  await i.reply({ content: `${t.set} <#${channel.id}>`, flags: ephemeral });
  void announce();
}

client.once(Events.ClientReady, async (c) => {
  await c.application.commands.set(commands);
  console.log(`Ready: ${c.user.tag}`);
  void announce();
  setInterval(() => void announce(), INTERVAL_MS);
});
client.on(Events.InteractionCreate, async (i) => {
  if (!i.isChatInputCommand() || !i.inCachedGuild()) return;
  try {
    await onCommand(i);
  } catch (error) {
    console.error(error);
    const reply = { content: texts(i.locale).error, flags: ephemeral } as const;
    await (i.deferred || i.replied ? i.followUp(reply) : i.reply(reply)).catch(() => {});
  }
});
client.on(Events.GuildDelete, (guild) => {
  if (!guild.available) return; // outage, not a removal
  delete store.guilds[guild.id];
  store.save();
});
client.on(Events.Error, console.error);
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void client.destroy().then(() => process.exit(0)));
}

await client.login(token);
