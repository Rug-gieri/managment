# Infanto Admin

Painel administrativo extraido do projeto principal da Infanto Modas.

## Variaveis de ambiente

Copie `.env.example` e ajuste:

```env
API_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Rodando localmente

1. Inicie a API/site em `Infanto_modas_nextjs`.
2. Defina `ADMIN_APP_ORIGIN=http://localhost:3001` no projeto principal.
3. Rode este admin com `npm run dev -- --port 3001`.

## Arquitetura

- O app possui rotas reais para login e secoes administrativas.
- O browser conversa apenas com o BFF deste projeto em `app/api/admin/*`.
- O BFF conversa com a API principal configurada em `API_URL`.
- A sessao administrativa fica em cookie `httpOnly`, sem expor token no frontend.

## Build

```bash
npm run build
```
