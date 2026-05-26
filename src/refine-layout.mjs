import "dotenv/config";
import {
  ChannelType,
  Client,
  GatewayIntentBits
} from "discord.js";

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !guildId) {
  console.error("Preencha DISCORD_BOT_TOKEN e DISCORD_GUILD_ID no arquivo .env.");
  process.exit(1);
}

const categoryRenames = new Map([
  ["📌 INÍCIO", "━━━━ 📌 INÍCIO ━━━━"],
  ["🎮 GAMEPLAY", "━━━━ 💬 COMUNIDADE ━━━━"],
  ["🪖 DAYZ", "━━━━ 🪖 DAYZ ━━━━"],
  ["🔫 COUNTER-STRIKE", "━━━━ 🔫 COUNTER-STRIKE ━━━━"],
  ["🎙️ VOZ GERAL", "━━━━ 🎙️ VOZ GERAL ━━━━"],
  ["🛡️ STAFF", "━━━━ 🛡️ STAFF ━━━━"]
]);

const channelRenames = new Map([
  ["boas-vindas", "👋┃boas-vindas"],
  ["regras", "📖┃regras"],
  ["avisos", "📣┃avisos"],
  ["cargos", "🎭┃cargos"],
  ["suporte", "🎫┃suporte"],
  ["geral-games", "💬┃geral"],
  ["clipes-e-momentos", "🎬┃clipes"],
  ["procurar-grupo", "🔎┃procurar-grupo"],
  ["agenda-de-partidas", "📅┃eventos"],
  ["dayz-geral", "🪖┃geral-dayz"],
  ["dayz-squad", "👥┃squad-dayz"],
  ["dayz-loot-trade", "🎒┃trocas-loot"],
  ["dayz-pvp", "⚔️┃pvp-dayz"],
  ["cs-geral", "🔫┃geral-cs"],
  ["cs-ranked", "🏆┃ranked-cs"],
  ["cs-clipes", "🎬┃clipes-cs"],
  ["staff-chat", "💼┃staff-chat"],
  ["logs", "📜┃logs"],
  ["moderação", "🛡️┃moderação"],
  ["tickets-staff", "🎫┃tickets-staff"],
  ["lobby", "🎙 Lobby"],
  ["duo", "👥 Duo"],
  ["squad", "🪖 Squad"],
  ["afk", "💤 AFK"],
  ["voz-dayz-01", "🪖 DayZ 01"],
  ["voz-dayz-02", "🪖 DayZ 02"],
  ["voz-cs-01", "🔫 CS 01"],
  ["voz-cs-02", "🔫 CS 02"]
]);

const channelsToDelete = new Set([
  "como-usar-o-servidor",
  "builds-e-loadouts",
  "dayz-servidores",
  "voz-dayz-03",
  "cs-casual",
  "cs-táticas",
  "cs-procurar-time",
  "voz-cs-03",
  "outros-games",
  "indicações",
  "voz-multigames-01",
  "voz-multigames-02",
  "voz-multigames-03",
  "trio",
  "call-aberta-01",
  "call-aberta-02",
  "planejamento"
]);

const archiveCategoryPrefixes = [
  "🗄️ ARQUIVO -"
];

const categoryOrder = [
  "━━━━ 📌 INÍCIO ━━━━",
  "━━━━ 💬 COMUNIDADE ━━━━",
  "━━━━ 🪖 DAYZ ━━━━",
  "━━━━ 🔫 COUNTER-STRIKE ━━━━",
  "━━━━ 🎙️ VOZ GERAL ━━━━",
  "━━━━ 🛡️ STAFF ━━━━"
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
  const guild = await client.guilds.fetch(guildId);
  await guild.channels.fetch();

  await deleteArchivedCategories(guild);
  await deleteLowPriorityChannels(guild);
  await moveEventsOutOfMultigames(guild);
  await renameCategories(guild);
  await renameChannels(guild);
  await deleteEmptyOldCategories(guild);
  await reorderCategories(guild);

  console.log("Refino visual concluído.");
  await client.destroy();
});

await client.login(token);

async function deleteArchivedCategories(guild) {
  const categories = guild.channels.cache.filter(
    (channel) =>
      channel.type === ChannelType.GuildCategory &&
      archiveCategoryPrefixes.some((prefix) => channel.name.startsWith(prefix))
  );

  for (const category of categories.values()) {
    const children = guild.channels.cache.filter((channel) => channel.parentId === category.id);
    for (const child of children.values()) {
      console.log(`Apagar canal arquivado: ${child.name}`);
      await child.delete("Remoção definitiva de estrutura antiga arquivada");
    }
    console.log(`Apagar categoria arquivada: ${category.name}`);
    await category.delete("Remoção definitiva de estrutura antiga arquivada");
  }
}

async function deleteLowPriorityChannels(guild) {
  for (const channelName of channelsToDelete) {
    const channel = guild.channels.cache.find((item) => item.name === channelName);
    if (!channel) continue;

    console.log(`Apagar canal pouco prioritário: ${channel.name}`);
    await channel.delete("Redução e priorização da estrutura do servidor");
  }
}

async function moveEventsOutOfMultigames(guild) {
  const events = guild.channels.cache.find((channel) => channel.name === "eventos");
  const community = findCategory(guild, "🎮 GAMEPLAY") ?? findCategory(guild, "━━━━ 💬 COMUNIDADE ━━━━");

  if (events && community && events.parentId !== community.id) {
    console.log("Mover eventos para Comunidade");
    await events.setParent(community.id, { lockPermissions: false });
  }
}

async function renameCategories(guild) {
  for (const [oldName, newName] of categoryRenames.entries()) {
    const category = findCategory(guild, oldName);
    if (!category) continue;

    console.log(`Renomear categoria: ${oldName} -> ${newName}`);
    await category.setName(newName, "Estilização visual das categorias");
  }
}

async function renameChannels(guild) {
  for (const [oldName, newName] of channelRenames.entries()) {
    const channel = guild.channels.cache.find((item) => item.name === oldName);
    if (!channel) continue;

    console.log(`Renomear canal: ${oldName} -> ${newName}`);
    await channel.setName(newName, "Padronização visual com ícones");
  }
}

async function deleteEmptyOldCategories(guild) {
  const oldNames = ["🎯 OUTROS JOGOS"];

  for (const categoryName of oldNames) {
    const category = findCategory(guild, categoryName);
    if (!category) continue;

    const children = guild.channels.cache.filter((channel) => channel.parentId === category.id);
    if (children.size > 0) continue;

    console.log(`Apagar categoria vazia: ${category.name}`);
    await category.delete("Categoria sem canais após priorização");
  }
}

async function reorderCategories(guild) {
  await guild.channels.fetch();

  for (const [index, categoryName] of categoryOrder.entries()) {
    const category = findCategory(guild, categoryName);
    if (!category) continue;

    await category.setPosition(index, { reason: "Ordenação final da estrutura priorizada" });
  }
}

function findCategory(guild, name) {
  return guild.channels.cache.find(
    (channel) => channel.type === ChannelType.GuildCategory && channel.name === name
  );
}
