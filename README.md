# Setup profissional do Discord

Este projeto automatiza a criação da estrutura profissional do servidor com bot oficial do Discord.

Ele não usa conta pessoal. Use um bot criado no Discord Developer Portal com permissões administrativas no servidor.

## 1. Preparar

```powershell
cd C:\Users\Marcos\discord-server-setup
npm install
Copy-Item .env.example .env
```

Edite `.env` e preencha:

- `DISCORD_BOT_TOKEN`
- `DISCORD_GUILD_ID`

Para pegar o ID do servidor, ative o modo desenvolvedor no Discord e copie o ID do servidor.

## 2. Rodar dry-run

```powershell
npm run setup
```

Com `APPLY=false`, o script só mostra o que faria.

## 3. Aplicar no servidor

Depois de revisar o dry-run:

```env
APPLY=true
DELETE_OLD_ROLES=false
ARCHIVE_OLD_LEADERSHIP=true
```

Execute:

```powershell
npm run setup
```

Só depois de validar tudo, se quiser remover cargos antigos:

```env
DELETE_OLD_ROLES=true
```

E rode novamente:

```powershell
npm run setup
```

## 4. Manter painel de cargos funcionando

O setup cria a mensagem com botões em `#cargos`, mas o bot precisa ficar rodando para responder aos cliques:

```powershell
npm run roles-bot
```

Recomendação: depois podemos transformar isso em serviço do Windows ou hospedar gratuitamente em uma plataforma compatível.

## 5. Bots externos recomendados

Além deste bot próprio para estrutura e cargos:

- Carl-bot: logs, automod complementar, embeds e mensagens recorrentes.
- Ticket King ou nyx: tickets de suporte, denúncias e parcerias.
- Sesh: eventos e partidas marcadas.
- Statbot: estatísticas e atividade do servidor.

Use também os recursos nativos do Discord:

- Community
- Rules Screening
- AutoMod
- Onboarding
- Server Guide
