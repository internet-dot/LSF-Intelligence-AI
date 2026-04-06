# DNS Setup — SaaS Subdomains

O dominio `lsfbuilderpro.com` NAO esta na Hostinger DNS.
Configurar os registos no painel do registar actual (Cloudflare, Namecheap, etc).

## Registos necessarios

| Tipo | Nome | Valor | TTL |
|------|------|-------|-----|
| A | @ | 76.13.15.128 | 3600 |
| A | app | 76.13.15.128 | 3600 |
| A | api | 76.13.15.128 | 3600 |
| A | evo | 76.13.15.128 | 3600 |
| A | n8n | 76.13.15.128 | 3600 |

## Verificacao

```bash
dig app.lsfbuilderpro.com
dig api.lsfbuilderpro.com
```

## SSL

Automatico via Let's Encrypt (EasyPanel/Traefik no VPS).
