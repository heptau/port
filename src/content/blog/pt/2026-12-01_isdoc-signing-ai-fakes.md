---
title: "Faturas em que já não se pode confiar: como assinar e verificar ISDOC diretamente no navegador"
description: "Hoje a IA falsifica de forma convincente quase tudo em poucos instantes, faturas incluídas. A assinatura eletrónica de ISDOC é uma resposta que existe há anos. A história de como nasceu o visualizador e assinador de ISDOC isdoc.80.cz."
locale: "pt"
categories: ["Standards & Society", "AI"]
date: 2026-12-01
tags: ["ISDOC", "faturação eletrónica", "assinatura eletrónica", "XMLDSig", "PWA", "IA", "open source"]
draft: false
image: "/images/2026-12-01_isdoc-viewer.webp"
translation_id: "2026-12-01_1"
---

Ainda há poucos anos, se recebesse uma fatura em PDF, era mais do que provável que fosse genuína. Falsificá-la era possível, mas exigia algum tempo, alguma habilidade e, no fundo, um motivo. Hoje basta carregar a fatura original numa ferramenta de IA, escrever «muda o número da conta e o valor» e, em segundos, tem um documento com exatamente o mesmo aspeto: o mesmo tipo de letra, o mesmo logótipo, o mesmo alinhamento. Ninguém o distingue à vista, nem o contabilista, nem o banco, nem o próprio.

E não falo só de faturas. Hoje já não se pode confiar a sério em nada que chegue sob a forma de imagem: uma fotografia, um scan, uma captura de ecrã ou um PDF. A voz clona-se a partir de alguns segundos de gravação, e nem uma videochamada é totalmente segura. Para as faturas isto é particularmente desagradável, porque por trás delas está dinheiro. A fraude em que alguém substitui o número de conta de um fornecedor já existia sem IA. Mas agora é barata, rápida e perfeitamente convincente.

A boa notícia é que a resposta existe, e na República Checa temos-la há muito tempo. Só que quase não se usa.

## Eletronização sempre que possível

Sou grande fã da eletronização. Em tudo o que possa substituir papel, retranscrição e «verificação manual» por dados legíveis por máquina, estou a favor. E a faturação era um dos sítios por onde mais ansiava. Uma fatura é, no fundo, um registo estruturado: fornecedor, cliente, linhas, taxas de IVA, valores, forma de pagamento. Enviá-la como imagem, que depois alguém (ou um OCR) volta a passar à mão para a contabilidade, é um carrossel inútil. Os erros surgem sempre que a informação é retranscrita.

Por isso, quando apareceu a norma **ISDOC**, fiquei entusiasmado. O ISDOC é a norma checa de faturação eletrónica: basicamente um ficheiro XML que contém todos os dados da fatura de forma legível por máquina. Nasceu sob a égide da [ICT Unie](https://ictu.cz) (antes SPIS) e, desde 2021, é gerido pelo Ministério do Interior. Assenta em esquemas XML, pelo que é possível verificar automaticamente se o documento está bem construído. Existe também a variante **ISDOCX**, um arquivo no qual se junta à fatura, por exemplo, o PDF ou outros anexos.

## Como conheci o ISDOC na UOL

Quando o ISDOC surgiu, eu trabalhava na [UOL](https://www.uol.cz), que era (e continua a ser) a maior empresa de contabilidade da República Checa. Por isso implementei-o logo. Não se tratava só de as faturas poderem exportar ISDOC. Fazia parte disso a **troca automática de faturas entre clientes da UOL**: quando um cliente emitia uma fatura a outro, o documento passava entre eles por via automática e ninguém tinha de retranscrever nada. E a própria UOL usava ISDOC na faturação aos seus clientes, tal como alguns outros fornecedores.

Era uma daquelas coisas que dá gosto programar: a norma é clara, o resultado vê-se logo e poupa mesmo trabalho a todas as partes.

## O visualizador que nunca chegou a existir

Já nessa altura me faltava uma coisa: um **visualizador de ficheiros ISDOC** como deve ser. Existiam alguns, mas praticamente só para Windows. Eu trabalhava em macOS e na empresa usávamos Linux. Quem recebesse um ISDOC por e-mail tinha duas opções: abri-lo como XML (o que não serve para nada) ou ter à mão um programa de contabilidade.

Comecei então qualquer coisa, mas nunca a levei até ao fim. Como é costume, havia sempre algo mais importante. A ideia, porém, ficou na cabeça.

## E agora, finalmente concluído

Hoje tenho à mão assistentes de IA capazes, que transformam o «um dia gostava de fazer isto» em «está pronto em poucos dias». Voltei, por isso, ao visualizador e levei-o mais longe do que tinha planeado na altura. O resultado está em **[isdoc.80.cz](https://isdoc.80.cz)**.

É uma **aplicação PWA**. Pode usá-la diretamente na web ou instalá-la no computador através do navegador, e então funciona também sem internet. Os ficheiros não são enviados para lado nenhum, tudo se passa no seu dispositivo.

![O visualizador ISDOC em isdoc.80.cz: avisos verdes de documento válido e assinatura válida, opções de aspeto da fatura e de pagamento QR, e a pré-visualização da fatura](/images/2026-12-01_isdoc-viewer.webp)

Atualmente consegue:

- **abrir e mostrar** ficheiros `.isdoc` e `.isdocx` (os anexos podem ser extraídos do arquivo), em qualquer sistema: Windows, macOS e Linux
- **verificar se o documento é válido**, isto é, se cumpre os esquemas XSD oficiais do ISDOC. A aplicação mostra a versão do documento e a lista de erros com os números das linhas
- **verificar a assinatura eletrónica** do documento: se a assinatura corresponde ao conteúdo, e apresentar os detalhes do certificado com que o documento foi assinado, incluindo a sua impressão digital; pode guardar um certificado concreto entre os de confiança
- **mostrar o código QR de pagamento**, tanto o pagamento QR checo como o SEPA QR para euros
- **assinar a fatura** (já falo disso)

Tem oito idiomas, modo escuro e algumas opções de aspeto da fatura. Mas o essencial são duas coisas em torno da assinatura.

## O que a verificação da assinatura mostra, e o que não mostra

A assinatura eletrónica do ISDOC é uma assinatura de documento XML (XMLDSig). É anexada diretamente ao ficheiro e contém duas coisas essenciais: uma soma de controlo do conteúdo e a assinatura dessa soma com a chave privada de quem assina. Se alguém, depois da assinatura, alterar um único carácter que seja, por exemplo o número da conta, **a assinatura deixa de corresponder**.

A aplicação verifica-o e mostra quem assinou o documento, quem emitiu o certificado, qual é a sua validade e quando foi feita a assinatura. No site encontra ficheiros de exemplo, entre eles uma **fatura alterada depois de assinada**, onde se vê o que aparece quando alguém tenta adulterar uma fatura.

E agora, com franqueza, o que a aplicação **não consegue**: verificar a **fiabilidade do certificado**, isto é, que foi emitido por uma autoridade de certificação reconhecida e que não foi revogado. Isso, infelizmente, está fora do alcance de uma aplicação web num navegador. A aplicação diz, portanto, «o conteúdo corresponde à assinatura e foi este certificado que assinou», mas se deve confiar nesse certificado tem de avaliar por si (ou verificar numa ferramenta que o saiba fazer). Prefiro dizê-lo de forma direta a prometer «verificado» onde isso não seria verdade.

### Lista própria de certificados de confiança

Na prática, porém, a confiança muitas vezes tem outro aspeto que não «uma cadeia até à autoridade de raiz». Conhece o seu fornecedor. Sabe que ele lhe envia sempre as faturas assinadas com o mesmo certificado, e pode confirmá-lo uma vez, por exemplo por telefone ou pessoalmente.

Por isso acrescentei a possibilidade de **guardar um certificado concreto entre os de confiança**. Nos detalhes da assinatura há o botão *Confiar neste certificado*. Quando o usa, o documento seguinte assinado com o mesmo certificado aparece logo como válido e de confiança, sem mais decisões.

Um pormenor importante: o certificado é identificado pela **impressão digital (fingerprint SHA-256)**, não pelo nome. Um atacante pode fabricar um certificado com o mesmo nome do seu fornecedor, mas não consegue fabricar um certificado com a mesma impressão digital. Por isso a aplicação mostra a impressão digital diretamente junto da assinatura, e o mesmo valor encontra-se também na janela de assinatura, para que o possa comparar com o fornecedor.

Mas é **a sua lista pessoal, não uma verificação junto da autoridade de certificação**. Fica guardada apenas neste navegador e não se sincroniza em lado nenhum. Avalia «este é o certificado em que decidi confiar», e não «este certificado é legalmente reconhecido e não foi revogado». Nem mais, nem menos.

Quando imprime uma fatura assinada, a aplicação pode acrescentar à impressão uma nota sobre a assinatura: quem assinou, quando, a impressão digital do certificado e a impressão digital (SHA-256) do ficheiro. A cópia em papel pode assim ser sempre associada ao original eletrónico.

## Assinar: quando a sua contabilidade não sabe

A segunda coisa que o site faz e que pode ser útil é **assinar** um ficheiro ISDOC já pronto. O botão *Assinar* está ao lado do botão Imprimir.

Porque é que alguém o quereria? Dois casos típicos:

- Usa **contabilidade na cloud** à qual não se atreve a confiar a sua assinatura eletrónica. Aliás, é uma cautela razoável: a chave privada é a sua assinatura e não há razão para a guardar num sítio qualquer.
- A sua contabilidade **não sabe assinar ISDOC de todo**. Gera a fatura, mas não acrescenta a assinatura.

Em ambos os casos, descarrega o ISDOC pronto, assina-o aqui e envia-o ao cliente. A chave fica consigo: a aplicação guarda-a no navegador como chave não exportável e não a envia para lado nenhum. Uma nota prática: o certificado é adicionado a partir de ficheiros PEM (certificado e chave privada não cifrada), por isso use para isto, de preferência, um **certificado separado, destinado à faturação**, e não aquele pessoal que tem também para outras coisas.

A assinatura é acrescentada ao ficheiro como XMLDSig padrão, pelo que outras ferramentas também a conseguem verificar. Um documento já assinado não é assinado uma segunda vez pela aplicação, porque a segunda assinatura invalidaria a primeira.

## Porque faz sentido precisamente agora

A assinatura não diz nada sobre se a fatura é **verdadeira**. Pode assinar-se também um disparate. Diz, porém, duas coisas que importam: que o conteúdo **não foi alterado por ninguém depois da assinatura** e que foi assinado pelo **titular de uma chave concreta**. Exatamente aquilo que a IA consegue falsificar numa imagem ou num PDF, não falsifica num XML assinado, porque não tem a chave.

Numa altura em que a IA muda de forma convincente qualquer coisa em qualquer outra em poucos instantes, uma fatura assinada eletronicamente é uma decisão bastante boa. Não é nenhuma tecnologia nova. É uma tecnologia que existe há anos e que, em conjunto com o ISDOC, se pode usar hoje, de graça e sem programa especial.

A assinatura tem uma fraqueza que convém conhecer: só protege quem a **verifica mesmo**. Uma fatura assinada cuja assinatura ninguém verifica não serve para nada. E uma fatura não assinada não se distingue em nada de uma falsificação. Por isso, enquanto o seu software de contabilidade não verificar as assinaturas por si, vale a velha boa regra: **se o fornecedor lhe comunicar por e-mail uma mudança de número de conta, confirme-a antes de pagar por outro canal**, por exemplo ligando você ao fornecedor para um número que já conhece. O importante é que a chamada seja iniciada por si, e não por quem lhe escreveu. A assinatura, no entanto, torna essa verificação mais barata e simples: em vez de «parece bem», tem uma resposta inequívoca sobre se o documento corresponde.

## Experimente

Se trabalha com ficheiros ISDOC, veja **[isdoc.80.cz](https://isdoc.80.cz)**. Encontra lá faturas de exemplo (assinada, não assinada e alterada depois da assinatura), pelo que pode experimentar tudo sem carregar nada. O código-fonte está no [GitHub](https://github.com/heptau/isdoc) sob a licença MIT, por isso ideias, erros e outros esquemas de fatura são bem-vindos.

E se não usa ISDOC, talvez seja altura de pensar se não se pode eliminar da sua faturação o «PDF como prova».
