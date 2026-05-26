import "dotenv/config";
import {
  Client,
  EmbedBuilder,
  GatewayIntentBits
} from "discord.js";

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !guildId) {
  console.error("Preencha DISCORD_BOT_TOKEN e DISCORD_GUILD_ID no arquivo .env.");
  process.exit(1);
}

const guides = [
  {
    channel: "📜┃logs",
    title: "Configuração recomendada: Carl-bot",
    color: 0x5865f2,
    lines: [
      "Use o dashboard do Carl-bot para registrar eventos importantes neste canal.",
      "",
      "Painel: https://carl.gg/",
      "",
      "Ativar:",
      "- mensagens apagadas",
      "- mensagens editadas",
      "- entradas e saídas",
      "- alterações de cargos",
      "- bans, kicks e mutes",
      "",
      "Automod recomendado:",
      "- bloquear spam/flood",
      "- bloquear convites externos",
      "- bloquear links suspeitos",
      "- limitar menções em massa"
    ]
  },
  {
    channel: "🛡️┃moderação",
    title: "Checklist de moderação",
    color: 0xe67e22,
    lines: [
      "Central da staff para alertas, ações de moderação e revisão de incidentes.",
      "",
      "Configurar no Discord nativo:",
      "- Community",
      "- Safety Setup",
      "- Rules Screening",
      "- AutoMod",
      "- Onboarding",
      "",
      "Configurar nos bots:",
      "- Carl-bot: logs e automod complementar",
      "- Ticket King: tickets privados para denúncia",
      "- Sesh: eventos sem menção em massa"
    ]
  },
  {
    channel: "🎫┃suporte",
    title: "Abrir suporte",
    color: 0x3498db,
    lines: [
      "Use este canal para abrir tickets de suporte, denúncia, parceria ou problema com cargo.",
      "",
      "Configuração recomendada para Ticket King:",
      "- painel público neste canal",
      "- equipe: Suporte, Moderador e Admin",
      "- transcripts em tickets-staff",
      "- categorias: Suporte geral, Denúncia, Parceria, Cargo",
      "",
      "Comando indicado pelo Ticket King: /panel"
    ]
  },
  {
    channel: "🎫┃tickets-staff",
    title: "Operação de tickets",
    color: 0x2ecc71,
    lines: [
      "Fluxo recomendado:",
      "",
      "1. Ticket aberto pelo membro em suporte.",
      "2. Suporte faz triagem inicial.",
      "3. Moderador assume denúncias ou conflitos.",
      "4. Admin entra apenas em casos sensíveis.",
      "5. Transcript arquivado antes de fechar.",
      "",
      "Evite resolver denúncias por DM. Centralize tudo por ticket."
    ]
  },
  {
    channel: "📅┃eventos",
    title: "Eventos e partidas",
    color: 0x1abc9c,
    lines: [
      "Use o Sesh para organizar eventos recorrentes.",
      "",
      "Sugestões:",
      "- raid/evento DayZ",
      "- ranked Counter-Strike",
      "- noite multigames",
      "- treino de squad",
      "",
      "Painel: https://sesh.fyi/",
      "",
      "Evite @everyone. Prefira mencionar cargos de interesse como DayZ, Counter-Strike ou Multigames."
    ]
  },
  {
    channel: "👋┃boas-vindas",
    title: "Como usar o servidor",
    color: 0x9b59b6,
    lines: [
      "1. Leia as regras.",
      "2. Vá em cargos e clique em Aceitar regras.",
      "3. Escolha seus jogos: DayZ, Counter-Strike ou Multigames.",
      "4. Use procurar-grupo para formar squad.",
      "5. Use suporte para tickets.",
      "6. Eventos ficam em agenda-de-partidas.",
      "",
      "Os canais antigos foram preservados em arquivo interno para a staff."
    ]
  }
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("clientReady", async () => {
  const guild = await client.guilds.fetch(guildId);
  await guild.channels.fetch();

  for (const guide of guides) {
    const channel = guild.channels.cache.find((item) => item.name === guide.channel);
    if (!channel?.isTextBased()) {
      console.log(`Canal não encontrado ou não textual: ${guide.channel}`);
      continue;
    }

    const embed = new EmbedBuilder()
      .setTitle(guide.title)
      .setDescription(guide.lines.join("\n"))
      .setColor(guide.color);

    const messages = await channel.messages.fetch({ limit: 20 });
    const existing = messages.find(
      (message) => message.author.id === client.user.id && message.embeds[0]?.title === guide.title
    );

    if (existing) {
      await existing.edit({ embeds: [embed] });
      console.log(`Atualizado: #${guide.channel}`);
    } else {
      await channel.send({ embeds: [embed] });
      console.log(`Publicado: #${guide.channel}`);
    }
  }

  await client.destroy();
});

await client.login(token);
