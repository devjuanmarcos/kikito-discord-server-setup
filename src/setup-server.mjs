import "dotenv/config";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  Client,
  EmbedBuilder,
  GatewayIntentBits,
  PermissionsBitField
} from "discord.js";

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;
const apply = process.env.APPLY === "true";
const deleteOldRoles = process.env.DELETE_OLD_ROLES === "true";
const archiveOldLeadership = process.env.ARCHIVE_OLD_LEADERSHIP !== "false";

if (!token || !guildId) {
  console.error("Preencha DISCORD_BOT_TOKEN e DISCORD_GUILD_ID no arquivo .env.");
  process.exit(1);
}

const roleSpecs = [
  { name: "Admin", color: 0xe74c3c, permissions: [PermissionsBitField.Flags.Administrator] },
  { name: "Moderador", color: 0xf39c12, permissions: [] },
  { name: "Suporte", color: 0x3498db, permissions: [] },
  { name: "Bot", color: 0x95a5a6, permissions: [] },
  { name: "VIP", color: 0xf1c40f, permissions: [] },
  { name: "Criador de Conteúdo", color: 0x9b59b6, permissions: [] },
  { name: "Streamer", color: 0xe91e63, permissions: [] },
  { name: "DayZ", color: 0x2ecc71, permissions: [] },
  { name: "Counter-Strike", color: 0x1abc9c, permissions: [] },
  { name: "Multigames", color: 0x5865f2, permissions: [] },
  { name: "Verificado", color: 0x57f287, permissions: [] },
  { name: "Membro", color: 0x99aab5, permissions: [] },
  { name: "Novato", color: 0x7f8c8d, permissions: [] },
  { name: "Silenciado", color: 0x2c2f33, permissions: [] }
];

const categorySpecs = [
  {
    name: "━━━━ 📌 INÍCIO ━━━━",
    channels: [
      ["👋┃boas-vindas", ChannelType.GuildText],
      ["📖┃regras", ChannelType.GuildText],
      ["📣┃avisos", ChannelType.GuildText],
      ["🎭┃cargos", ChannelType.GuildText],
      ["🎫┃suporte", ChannelType.GuildText]
    ]
  },
  {
    name: "━━━━ 💬 COMUNIDADE ━━━━",
    channels: [
      ["💬┃geral", ChannelType.GuildText],
      ["🎬┃clipes", ChannelType.GuildText],
      ["🔎┃procurar-grupo", ChannelType.GuildText],
      ["📅┃eventos", ChannelType.GuildText]
    ]
  },
  {
    name: "━━━━ 🪖 DAYZ ━━━━",
    channels: [
      ["🪖┃geral-dayz", ChannelType.GuildText],
      ["👥┃squad-dayz", ChannelType.GuildText],
      ["🎒┃trocas-loot", ChannelType.GuildText],
      ["⚔️┃pvp-dayz", ChannelType.GuildText],
      ["🪖 DayZ 01", ChannelType.GuildVoice],
      ["🪖 DayZ 02", ChannelType.GuildVoice]
    ]
  },
  {
    name: "━━━━ 🔫 COUNTER-STRIKE ━━━━",
    channels: [
      ["🔫┃geral-cs", ChannelType.GuildText],
      ["🏆┃ranked-cs", ChannelType.GuildText],
      ["🎬┃clipes-cs", ChannelType.GuildText],
      ["🔫 CS 01", ChannelType.GuildVoice],
      ["🔫 CS 02", ChannelType.GuildVoice]
    ]
  },
  {
    name: "━━━━ 🎙️ VOZ GERAL ━━━━",
    channels: [
      ["🎙 Lobby", ChannelType.GuildVoice],
      ["👥 Duo", ChannelType.GuildVoice],
      ["🪖 Squad", ChannelType.GuildVoice],
      ["💤 AFK", ChannelType.GuildVoice]
    ]
  },
  {
    name: "━━━━ 🛡️ STAFF ━━━━",
    channels: [
      ["💼┃staff-chat", ChannelType.GuildText],
      ["📜┃logs", ChannelType.GuildText],
      ["🛡️┃moderação", ChannelType.GuildText],
      ["🎫┃tickets-staff", ChannelType.GuildText]
    ]
  }
];

const managedRoleNames = new Set(roleSpecs.map((role) => role.name));
const keepRoleNames = new Set(["@everyone", ...managedRoleNames]);
const oldRoleAllowlist = new Set(["Admin", "Moderador", "Suporte", "Bot"]);

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once("clientReady", async () => {
  const guild = await client.guilds.fetch(guildId);
  await guild.roles.fetch();
  await guild.channels.fetch();

  console.log(`Servidor: ${guild.name}`);
  console.log(`Modo: ${apply ? "APLICANDO" : "DRY-RUN"}`);

  const roles = await ensureRoles(guild);
  await ensureCategoriesAndChannels(guild, roles);
  await renameWarzoneChannels(guild);
  await archiveLeadershipCategories(guild);
  await postStarterMessages(guild);
  await cleanupOldRoles(guild);

  console.log("Concluído.");
  await client.destroy();
});

await client.login(token);

async function ensureRoles(guild) {
  const roles = new Map();

  for (const spec of [...roleSpecs].reverse()) {
    const existing = guild.roles.cache.find((role) => role.name === spec.name);
    if (existing) {
      roles.set(spec.name, existing);
      console.log(`Cargo existe: ${spec.name}`);
      continue;
    }

    console.log(`Criar cargo: ${spec.name}`);
    if (!apply) continue;

    const created = await guild.roles.create({
      name: spec.name,
      colors: { primaryColor: spec.color },
      permissions: spec.permissions,
      mentionable: false,
      reason: "Padronização profissional do servidor"
    });
    roles.set(spec.name, created);
  }

  return roles;
}

async function ensureCategoriesAndChannels(guild, roles) {
  for (const categorySpec of categorySpecs) {
    let category = guild.channels.cache.find(
      (channel) => channel.type === ChannelType.GuildCategory && channel.name === categorySpec.name
    );

    if (!category) {
      console.log(`Criar categoria: ${categorySpec.name}`);
      if (apply) {
        category = await guild.channels.create({
          name: categorySpec.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: permissionOverwritesForCategory(guild, roles, categorySpec.name),
          reason: "Padronização profissional do servidor"
        });
      }
    } else {
      console.log(`Categoria existe: ${categorySpec.name}`);
      if (apply) {
        await category.permissionOverwrites.set(
          permissionOverwritesForCategory(guild, roles, categorySpec.name),
          "Atualização de permissões por categoria"
        );
      }
    }

    for (const [name, type] of categorySpec.channels) {
      const existing = guild.channels.cache.find((channel) => channel.name === name);
      if (existing) {
        console.log(`Canal existe: ${name}`);
        if (apply && category && existing.parentId !== category.id) {
          await existing.setParent(category.id, { lockPermissions: false });
        }
        continue;
      }

      console.log(`Criar canal: ${name}`);
      if (!apply || !category) continue;

      await guild.channels.create({
        name,
        type,
        parent: category.id,
        reason: "Padronização profissional do servidor"
      });
    }
  }
}

function permissionOverwritesForCategory(guild, roles, categoryName) {
  const everyone = guild.roles.everyone.id;
  const admin = roles.get("Admin")?.id;
  const moderador = roles.get("Moderador")?.id;
  const suporte = roles.get("Suporte")?.id;
  const verificado = roles.get("Verificado")?.id;
  const novato = roles.get("Novato")?.id;
  const silenciado = roles.get("Silenciado")?.id;
  const dayz = roles.get("DayZ")?.id;
  const cs = roles.get("Counter-Strike")?.id;
  const multigames = roles.get("Multigames")?.id;

  const baseMemberOverwrites = [
    allow(verificado, [
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.Connect,
      PermissionsBitField.Flags.Speak,
      PermissionsBitField.Flags.ReadMessageHistory
    ]),
    allow(novato, [
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.ReadMessageHistory
    ]),
    deny(silenciado, [
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.Speak,
      PermissionsBitField.Flags.AddReactions
    ]),
    allow(admin, [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ManageChannels]),
    allow(moderador, [
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.ManageMessages,
      PermissionsBitField.Flags.MoveMembers,
      PermissionsBitField.Flags.MuteMembers,
      PermissionsBitField.Flags.DeafenMembers
    ])
  ].filter(Boolean);

  if (categoryName === "━━━━ 📌 INÍCIO ━━━━") {
    return [
      {
        id: everyone,
        allow: [
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.ReadMessageHistory
        ],
        deny: [
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.Connect,
          PermissionsBitField.Flags.Speak
        ]
      },
      ...baseMemberOverwrites
    ];
  }

  if (categoryName === "━━━━ 🛡️ STAFF ━━━━") {
    return [
      deny(everyone, [PermissionsBitField.Flags.ViewChannel]),
      allow(admin, [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ManageChannels]),
      allow(moderador, [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.ManageMessages
      ]),
      allow(suporte, [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory
      ])
    ].filter(Boolean);
  }

  if (categoryName === "━━━━ 🪖 DAYZ ━━━━") {
    baseMemberOverwrites.push(allow(dayz, gameplayPermissions()));
  }

  if (categoryName === "━━━━ 🔫 COUNTER-STRIKE ━━━━") {
    baseMemberOverwrites.push(allow(cs, gameplayPermissions()));
  }

  if (categoryName === "━━━━ 💬 COMUNIDADE ━━━━") {
    baseMemberOverwrites.push(allow(multigames, gameplayPermissions()));
  }

  return [
    deny(everyone, [
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.Connect,
      PermissionsBitField.Flags.Speak
    ]),
    ...baseMemberOverwrites
  ];
}

function gameplayPermissions() {
  return [
    PermissionsBitField.Flags.ViewChannel,
    PermissionsBitField.Flags.SendMessages,
    PermissionsBitField.Flags.ReadMessageHistory,
    PermissionsBitField.Flags.Connect,
    PermissionsBitField.Flags.Speak
  ];
}

function allow(id, permissions) {
  if (!id) return null;
  return { id, allow: permissions };
}

function deny(id, permissions) {
  if (!id) return null;
  return { id, deny: permissions };
}

async function renameWarzoneChannels(guild) {
  const replacements = [
    [/warzone/i, "dayz-geral"],
    [/war-zone/i, "dayz-geral"],
    [/warz/i, "dayz-geral"]
  ];

  for (const channel of guild.channels.cache.values()) {
    const replacement = replacements.find(([pattern]) => pattern.test(channel.name));
    if (!replacement) continue;

    console.log(`Renomear canal antigo: ${channel.name} -> ${replacement[1]}`);
    if (apply) {
      await channel.setName(replacement[1], "Migração de Warzone para DayZ");
    }
  }
}

async function archiveLeadershipCategories(guild) {
  if (!archiveOldLeadership) return;

  for (const channel of guild.channels.cache.values()) {
    if (channel.type !== ChannelType.GuildCategory) continue;
    if (!/lideran|liderança|leadership/i.test(channel.name)) continue;

    const newName = "🗄️ ARQUIVO - LIDERANÇA";
    console.log(`Arquivar categoria de liderança: ${channel.name} -> ${newName}`);
    if (apply) {
      await channel.setName(newName, "Substituição por categoria STAFF");
    }
  }
}

async function postStarterMessages(guild) {
  const welcome = guild.channels.cache.find((channel) => channel.name === "👋┃boas-vindas");
  const regras = guild.channels.cache.find((channel) => channel.name === "📖┃regras");
  const cargos = guild.channels.cache.find((channel) => channel.name === "🎭┃cargos");

  if (welcome?.isTextBased()) {
    await postOnce(welcome, welcomeEmbed(), "Mensagem inicial de boas-vindas");
  }

  if (regras?.isTextBased()) {
    await postOnce(regras, rulesEmbed(), "Mensagem inicial de regras");
  }

  if (cargos?.isTextBased()) {
    await postOnce(cargos, rolesEmbed(), "Painel inicial de cargos", roleButtons());
  }
}

async function postOnce(channel, embed, label, components = []) {
  console.log(`Garantir mensagem: ${label}`);
  if (!apply) return;

  const messages = await channel.messages.fetch({ limit: 20 });
  const existing = messages.find(
    (message) => message.author.id === client.user.id && message.embeds[0]?.title === embed.data.title
  );

  if (existing) {
    await existing.edit({ embeds: [embed], components });
    return;
  }

  await channel.send({ embeds: [embed], components });
}

function welcomeEmbed() {
  return new EmbedBuilder()
    .setTitle("Bem-vindo ao servidor")
    .setDescription(
      [
        "Leia as regras, escolha seus cargos e entre nos canais certos para jogar com a comunidade.",
        "",
        "Escolha seus interesses em #cargos: DayZ, Counter-Strike ou Multigames.",
        "Se precisar de ajuda, use #suporte."
      ].join("\n")
    )
    .setColor(0x5865f2);
}

function rulesEmbed() {
  return new EmbedBuilder()
    .setTitle("Regras do servidor")
    .setDescription(
      [
        "1. Respeite todos os membros.",
        "2. Não envie spam, flood ou conteúdo malicioso.",
        "3. Não divulgue links sem autorização da staff.",
        "4. Não use discurso de ódio, assédio ou perseguição.",
        "5. Não publique dados pessoais seus ou de terceiros.",
        "6. Use os canais corretos para cada assunto.",
        "7. Trapaças, venda de cheats ou incentivo a exploit não são permitidos.",
        "8. Discussões devem ser resolvidas com maturidade. Se necessário, abra ticket.",
        "9. A staff pode intervir para preservar a organização e segurança do servidor.",
        "10. Ao permanecer no servidor, você concorda com estas regras."
      ].join("\n")
    )
    .setColor(0xe74c3c);
}

function rolesEmbed() {
  return new EmbedBuilder()
    .setTitle("Escolha seus cargos")
    .setDescription(
      [
        "Use os botões abaixo para liberar os canais dos jogos que você acompanha.",
        "",
        "Clique em Aceitar regras para liberar o acesso principal.",
        "Você pode ativar ou remover um cargo quando quiser clicando novamente."
      ].join("\n")
    )
    .setColor(0x2ecc71);
}

function roleButtons() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("verify:Verificado").setLabel("Aceitar regras").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("role:DayZ").setLabel("DayZ").setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId("role:Counter-Strike")
        .setLabel("Counter-Strike")
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("role:Multigames").setLabel("Multigames").setStyle(ButtonStyle.Secondary)
    )
  ];
}

async function cleanupOldRoles(guild) {
  if (!deleteOldRoles) {
    console.log("Limpeza de cargos antigos desativada.");
    return;
  }

  await guild.roles.fetch();

  const candidates = guild.roles.cache.filter((role) => {
    if (role.managed || role.id === guild.roles.everyone.id) return false;
    if (keepRoleNames.has(role.name) || oldRoleAllowlist.has(role.name)) return false;
    return role.editable;
  });

  for (const role of candidates.values()) {
    console.log(`Apagar cargo antigo: ${role.name}`);
    if (apply) {
      await role.delete("Remoção de cargos antigos após padronização");
    }
  }
}
