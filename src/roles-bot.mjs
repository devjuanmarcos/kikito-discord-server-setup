import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Partials
} from "discord.js";

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error("Preencha DISCORD_BOT_TOKEN no arquivo .env.");
  process.exit(1);
}

const assignableRoles = new Set(["DayZ", "Counter-Strike", "Multigames"]);

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
  partials: [Partials.Channel]
});

client.once("clientReady", () => {
  console.log(`Painel de cargos ativo como ${client.user.tag}.`);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  if (interaction.customId === "verify:Verificado") {
    const role = interaction.guild.roles.cache.find((item) => item.name === "Verificado");
    if (!role) {
      await interaction.reply({ content: "Cargo Verificado não encontrado.", ephemeral: true });
      return;
    }

    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!member.roles.cache.has(role.id)) {
      await member.roles.add(role, "Verificação pelo painel de cargos");
    }

    await interaction.reply({ content: "Acesso liberado. Bem-vindo.", ephemeral: true });
    return;
  }

  if (!interaction.customId.startsWith("role:")) return;

  const roleName = interaction.customId.slice("role:".length);
  if (!assignableRoles.has(roleName)) {
    await interaction.reply({ content: "Cargo não configurado.", ephemeral: true });
    return;
  }

  const role = interaction.guild.roles.cache.find((item) => item.name === roleName);
  if (!role) {
    await interaction.reply({ content: `Cargo ${roleName} não encontrado.`, ephemeral: true });
    return;
  }

  const member = await interaction.guild.members.fetch(interaction.user.id);
  const hasRole = member.roles.cache.has(role.id);

  if (hasRole) {
    await member.roles.remove(role, "Remoção por botão no painel de cargos");
    await interaction.reply({ content: `Cargo removido: ${roleName}`, ephemeral: true });
    return;
  }

  await member.roles.add(role, "Atribuição por botão no painel de cargos");
  await interaction.reply({ content: `Cargo adicionado: ${roleName}`, ephemeral: true });
});

await client.login(token);
