import "dotenv/config";
import {
  ChannelType,
  Client,
  GatewayIntentBits,
  PermissionsBitField
} from "discord.js";

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !guildId) {
  console.error("Preencha DISCORD_BOT_TOKEN e DISCORD_GUILD_ID no arquivo .env.");
  process.exit(1);
}

const legacyCategoryNames = [
  "━━━━━━━━❪𝙿𝚁𝙸𝙽𝙲𝙸𝙿𝙰𝙻❫━━━━━━━━",
  "──────⊱𝚂𝙴𝙹𝙰𝙼 𝙱𝙴𝙼 𝚅𝙸𝙽𝙳𝙾𝚂⊰──────",
  "╚─━━━━━━░𝙼𝚄𝚂𝙸𝙲𝙰░━━━━━━─╝"
];

const leadershipCategoryNames = [
  "━─━────༺𝙻𝙸𝙳𝙴𝚁𝙰𝙽𝙲𝙰༻────━─━"
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
  const guild = await client.guilds.fetch(guildId);
  await guild.roles.fetch();
  await guild.channels.fetch();

  const admin = guild.roles.cache.find((role) => role.name === "Admin");
  const moderador = guild.roles.cache.find((role) => role.name === "Moderador");

  for (const categoryName of legacyCategoryNames) {
    const category = guild.channels.cache.find(
      (channel) => channel.type === ChannelType.GuildCategory && channel.name === categoryName
    );
    if (!category) continue;

    const archiveName = archiveNameFor(category.name);
    console.log(`Arquivar categoria antiga: ${category.name} -> ${archiveName}`);
    await category.setName(archiveName, "Arquivamento da estrutura antiga");
    await category.permissionOverwrites.set(archivePermissions(guild, admin, moderador), "Ocultar arquivo antigo");

    for (const child of guild.channels.cache.filter((channel) => channel.parentId === category.id).values()) {
      const renamed = renamedLegacyChannel(child.name);
      if (renamed && renamed !== child.name) {
        console.log(`Renomear canal antigo: ${child.name} -> ${renamed}`);
        await child.setName(renamed, "Padronização de canais antigos arquivados");
      }
    }
  }

  for (const categoryName of leadershipCategoryNames) {
    const category = guild.channels.cache.find(
      (channel) => channel.type === ChannelType.GuildCategory && channel.name === categoryName
    );
    if (!category) continue;

    console.log(`Remover categoria de liderança antiga: ${category.name}`);
    const children = guild.channels.cache.filter((channel) => channel.parentId === category.id);
    for (const child of children.values()) {
      console.log(`Apagar canal de liderança antigo: ${child.name}`);
      await child.delete("Remoção da estrutura antiga de liderança");
    }
    await category.delete("Remoção da estrutura antiga de liderança");
  }

  await client.destroy();
});

await client.login(token);

function archivePermissions(guild, admin, moderador) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionsBitField.Flags.ViewChannel]
    }
  ];

  if (admin) {
    overwrites.push({
      id: admin.id,
      allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory]
    });
  }

  if (moderador) {
    overwrites.push({
      id: moderador.id,
      allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory]
    });
  }

  return overwrites;
}

function archiveNameFor(name) {
  if (name.includes("𝙿𝚁𝙸𝙽𝙲𝙸𝙿𝙰𝙻")) return "🗄️ ARQUIVO - PRINCIPAL ANTIGO";
  if (name.includes("𝚂𝙴𝙹𝙰𝙼")) return "🗄️ ARQUIVO - BOAS-VINDAS ANTIGO";
  if (name.includes("𝙼𝚄𝚂𝙸𝙲𝙰")) return "🗄️ ARQUIVO - MÚSICA ANTIGO";
  return `🗄️ ARQUIVO - ${name}`;
}

function renamedLegacyChannel(name) {
  if (name.includes("ᴡᴀʀᴢᴏɴᴇ")) return "arquivo-dayz-antigo";
  if (name === "🔫┃dayz") return "arquivo-dayz-duplicado";
  return null;
}
