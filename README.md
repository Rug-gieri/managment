# Infanto Admin

Painel administrativo extraido do projeto principal da Infanto Modas.

## Variaveis de ambiente

Copie `.env.example` e ajuste:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Rodando localmente

1. Inicie a API/site em `Infanto_modas_nextjs`.
2. Defina `ADMIN_APP_ORIGIN=http://localhost:3001` no projeto principal.
3. Rode este admin com `npm run dev -- --port 3001`.

## Build

```bash
npm run build
```
