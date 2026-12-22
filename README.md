# LínguaViva 🦊

Pequenos passos, grandes descobertas.

Site de conscientização e plataforma de atividades para ajudar a comunicação de crianças do 1º ao 5º ano, incluindo crianças com TDAH, autismo ou dificuldade de fala. Para pais, responsáveis e professores acompanharem atividades e progresso, no ritmo de cada criança.

Site ao vivo: https://lingua-viva-jj.vercel.app

## Prévia

![Raposa do LínguaViva aprendendo com uma menina](lingua-viva/src/assets/images/raposa_menina.jpg)

A área do aluno tem painel infantil com as áreas **Letras, Sons, Palavras, Sílabas e Fonética**, atividades jogáveis com lição, quiz, montar palavra/frase, acerto, erro, XP e progresso. Gestor, Professor e Responsável têm áreas próprias depois do login.

## Stack

- React + TypeScript + Vite
- react-router-dom
- Supabase (PostgreSQL + Auth)
- CSS próprio, sem Tailwind
- Deploy na Vercel

## Como rodar

No PowerShell, dentro da pasta do app:

```powershell
cd lingua-viva
npm.cmd install
npm.cmd run dev
```

Crie um arquivo `.env` em `lingua-viva/` com a URL e a chave pública (anon/publishable) do Supabase. Nunca coloque a chave `service_role` no frontend.

## Estrutura

- `lingua-viva/src/pages/` — Home, Sobre, Contato, Login, Aluno (atividades), Professor/Responsável, Gestor, recuperação de senha
- `lingua-viva/src/components/` — Header, Footer, Hero e seções da home
- `lingua-viva/src/lib/supabase.ts` — cliente do Supabase
- `lingua-viva/src/styles/` — CSS por página/seção
- `supabase/` — SQL das tabelas (rodar manualmente no Supabase, com aprovação)
