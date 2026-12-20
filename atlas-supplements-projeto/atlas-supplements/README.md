# ATLAS SUPPLEMENTS

Projeto Next.js para uma vitrine de suplementos por links de afiliados.

## Requisitos
- Node.js 20 ou superior
- Conta Supabase
- Conta GitHub e Netlify

## 1. Instalar
Abra o terminal dentro da pasta do projeto e execute:

```bash
npm install
```

## 2. Configurar Supabase
1. Crie um projeto novo no Supabase, separado de qualquer outro site.
2. Abra SQL Editor.
3. Abra `supabase/schema.sql`, substitua todas as ocorrências de `SEU_EMAIL_ADMIN` pelo e-mail que será o único administrador.
4. Execute o SQL.
5. Em Authentication > Users, crie o usuário administrador com esse e-mail e uma senha forte.
6. Em Project Settings > API, copie Project URL e a chave `anon`/publishable.

## 3. Configurar variáveis
Crie um arquivo chamado `.env.local` na raiz, copiando `.env.example`, e preencha:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_ADMIN_EMAIL`

Use exatamente o mesmo e-mail nas três configurações: usuário do Supabase, políticas SQL e variável de ambiente.

## 4. Executar localmente
```bash
npm run dev
```
Abra http://localhost:3000

## 5. Publicar
Envie os arquivos para o repositório GitHub `atlas-supplements`. Depois importe esse repositório no Netlify e configure as mesmas três variáveis de ambiente nas configurações do site. O comando de build é `npm run build`.

## Funcionalidades incluídas
- Página inicial responsiva com identidade preta, branca e laranja.
- Busca e filtro por categoria.
- Vitrines de produtos, ofertas e destaques.
- Painel `/admin` com login Supabase.
- Cadastro, edição, exclusão e ativação de produtos.
- Upload de imagens no Supabase Storage.
- Links de afiliados externos.

## Observações importantes
- A vitrine mostra produtos demonstrativos enquanto o Supabase não estiver configurado. Eles não são ofertas reais e seus botões não levam a lojas.
- Para usar produtos reais, configure o Supabase e cadastre seus links e preços verificados no painel.
- O painel é restrito por e-mail e as políticas RLS do banco também verificam o e-mail autorizado. Nunca coloque a chave `service_role` no navegador.
- O projeto é uma base inicial; revise e teste a configuração de segurança antes de publicar para o público.
- Compras e pagamentos acontecem nas lojas parceiras, não neste site.
