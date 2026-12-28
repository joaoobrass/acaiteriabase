# Açaí da Casa

Extraia o ZIP. Na pasta que contém preview.mjs, com Node.js instalado, execute `node preview.mjs` ou `npm start`. Abra http://localhost:3000 no navegador. Não é preciso instalar pacotes.

O servidor lê os arquivos ao iniciar. Reinicie-o após editar o site. A variável de ambiente PORT permite escolher outra porta.

## Publicação estática

Use a pasta site como raiz pública. A página inicial é site/index.html. Mantenha juntos todos os arquivos dessa pasta.

## Configuração

Em site/catalogo.js, ajuste os preços em centavos e o campo loja.whatsapp com o número da empresa, incluindo país e DDD, somente dígitos. O número está vazio na demonstração, que permite escolher o destinatário. Não há cobrança online. O carrinho fica no navegador.
