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

const targetRoles = new Set([
  "Admin",
  "Moderador",
  "Suporte",
  "Bot",
  "VIP",
  "Criador de Conteúdo",
  "Streamer",
  "DayZ",
  "Counter-Strike",
  "Multigames",
  "Verificado",
  "Membro",
  "Novato",
  "Silenciado"
]);

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
  const guild = await client.guilds.fetch(guildId);
  await guild.roles.fetch();
  await guild.channels.fetch();

  console.log(`Servidor: ${guild.name}`);
  console.log("");

  console.log("Cargos fora do padrão que o bot conseguiria apagar:");
  const oldRoles = guild.roles.cache
    .filter((role) => !role.managed && role.id !== guild.roles.everyone.id && !targetRoles.has(role.name) && role.editable)
    .sort((a, b) => b.position - a.position);

  if (oldRoles.size === 0) {
    console.log("- nenhum");
  } else {
    for (const role of oldRoles.values()) {
      console.log(`- ${role.name}`);
    }
  }

  console.log("");
  console.log("Categorias:");
  const categories = guild.channels.cache
    .filter((channel) => channel.type === ChannelType.GuildCategory)
    .sort((a, b) => a.rawPosition - b.rawPosition);

  for (const category of categories.values()) {
    console.log(`- ${category.name}`);
  }

  await client.destroy();
});

await client.login(token);
