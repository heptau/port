---
title: "Eu pagaria por isto. Ninguém o vende."
description: "Queria um programa simples para a minha balança inteligente e pagaria por ele sem hesitar. Não existe nenhum, por isso escrevi o Zygos."
locale: "pt"
categories: ["Software Engineering"]
tags: ["zygos", "bluetooth", "privacidade", "ia", "open source"]
image: "/images/2026-12-08_zygos-overview-en.webp"
date: 2026-12-08
draft: false
translation_id: "2026-12-08_1"
---

Tenho uma balança inteligente, uma família e vontade de fazer uma única coisa: subir para a balança e ver o número. O resto gostaria de deixar a cargo de um programa. Pagaria por ele, de bom grado, um preço único. Só que esse programa ninguém o vende.

## O que me ofereceu o fabricante

Como já tinha a balança, comecei pela aplicação oficial do fabricante. Suporta vários utilizadores, isso não se lhe pode negar. O resto já é pior.

O registo, formalmente, não é obrigatório, mas faz-se sozinho em segundo plano. Fico, portanto, registado nalgum lado sem ter clicado em nada. As minhas medições são guardadas numa cloud que não escolhi, e falamos de dados de saúde de toda a família, crianças incluídas. A isto juntam-se os anúncios: ao arrancar, ao exportar e, provavelmente, noutros sítios em que não cheguei a tropeçar.

O que mais me chamou a atenção, porém, foi outra coisa. A aplicação mostra vinte valores diferentes. Parece fantástico, até percebermos de onde vêm. A balança mede um número. A altura no perfil está desatualizada. Tudo o resto é uma estimativa construída sobre estes dois dados. Vinte números que parecem medições e que, na verdade, são um dado e um dado desatualizado. Para um adulto, isto é só enganador. Para uma criança, que cresce todos os meses, está simplesmente errado.

## O que encontrei fora disso

Procurei alternativas. Além da aplicação oficial, encontrei apenas uma: uma aplicação para Android sob licença GPL. Eu uso iOS.

A licença GPL permitir-me-ia modificá-la. Mas portá-la para iOS, ou transformá-la numa aplicação de desktop, daria mais trabalho do que escrever uma de raiz. É um momento estranho: existe código livre e, mesmo assim, é mais rápido começar do zero.

## O que não me entra na cabeça

Compreenderia se as balanças inteligentes não se vendessem. Mas vendem-se. Não consegui encontrar números exatos; um dado fiável sobre o número de unidades vendidas não existe em lado nenhum de forma gratuita. Basta, no entanto, abrir qualquer loja online checa e aparecem dezenas de modelos a partir de umas centenas de coroas, e todos transmitem por Bluetooth, no fundo, o mesmo que o Zygos lê. O hardware está pronto, a oferta é vasta, e software pronto e decente ninguém faz.

Uma explicação possível: o fabricante da balança vende a balança. A aplicação é um item de custo, e a cloud com anúncios é uma maneira de pelo menos pagar uma parte dela. A ninguém compensa fazer um programa sem conta, sem cloud e sem anúncios, e vendê-lo por um preço único. Esse mercado é demasiado pequeno para uma empresa e demasiado trabalhoso para um indivíduo.

## Por isso escrevi-o

O Zygos é um monitor local de balanças inteligentes para toda a casa. Escuta a transmissão Bluetooth da balança e guarda as medições numa base de dados SQLite no meu disco. Sem conta, sem cloud, sem telemetria.

No fim, decidi-me por uma aplicação de desktop com interface web. A razão é simples: no futuro quero que o Zygos possa correr permanentemente num servidor, sem ser preciso iniciar nada antes de nos pesarmos. E que qualquer pessoa da casa possa consultar os resumos a partir do telemóvel ou do computador. O servidor web já está na aplicação e funciona, mas por omissão está desligado e tudo fica acessível apenas nesse computador. Quando o ligo, defino em que porta e a partir de que endereços se pode ligar-lhe, e os navegadores têm, por omissão, apenas leitura.

![Resumo de uma pessoa no Zygos: última medição, peso, IMC e um gráfico com o intervalo típico para a idade (exemplo com dados fictícios)](/images/2026-12-08_zygos-overview-en.webp)

Na imagem estão dados de exemplo fictícios, não as minhas medições.

As funcionalidades nasceram das objeções da introdução. A decisão mais importante é que na base de dados só se guardam as medições em bruto. Todo o resto, ou seja, IMC, composição corporal, metabolismo basal e peso ideal, calcula-se apenas em tempo de execução. Assim, quando alguém inventar uma fórmula melhor, melhora-se todo o histórico, e não apenas as pesagens futuras. A altura é tratada da mesma forma: o Zygos não a guarda como um único número no perfil, mas como uma série temporal com uma estimativa baseada nas tabelas de crescimento da WHO. Nas crianças, por isso, não mostra o intervalo de IMC de adulto, que para uma criança não significa nada, mas o percentil por idade e sexo, e no gráfico vê-se como o peso e a altura se movem em relação ao intervalo habitual.

Uma casa com uma só balança significa que sobem para ela várias pessoas. O Zygos reconhece a pessoa pelo seu histórico de peso. Quando não tem certeza, não atribui a medição às cegas, deixa-a numa fila de não atribuídas e eu atribuo-a com um clique, e a atribuição pode ser corrigida a qualquer momento. As próprias balanças são tratadas de forma semelhante. Cada uma tem a sua calibração (deslocamento e escala), que também se pode definir a partir de um peso conhecido, e uma balança nova fica à espera de aprovação antes de as suas medições começarem a contar.

Para que os dados não fiquem fechados, o Zygos importa JSON e CSV, bem como o histórico da aplicação original, permite a introdução manual de medições e exporta para Markdown, separadamente por cada pessoa. Tem também um servidor MCP, porque à pergunta «como mudou o meu peso em meio ano?» pode-se responder perguntando a um agente de IA, sem ter de ler gráficos. E para que outras pessoas também possam usar a aplicação, está traduzida em nove idiomas e tem tema claro e escuro.

O desenvolvimento acabou por ser surpreendentemente tranquilo. Correu sobre rodas, sem atrasos. Dediquei-lhe dois dias, e só à noite. O que demorou mais foi descobrir que a minha balança não mede qualquer impedância. Primeiro deduzi-o do que a balança transmite e depois confirmei-o com cálculos a partir dos valores que a aplicação oficial mostrava. E esta é uma descoberta que combina com a introdução: a aplicação mostra valores de composição corporal numa balança que não mede nada disso.

No fim de contas, percebe-se que algo está a mudar aqui. Há uns anos, teria levado meses a escrever o mesmo programa e provavelmente teria desistido. Com IA, passou a ser um projeto de poucos dias, e à letra. Há milhares destas necessidades estreitas em que um produto não compensa. O que é novo é apenas o preço a que cada um as pode resolver sozinho.

Se alguém mo tivesse oferecido há uma semana por um preço único razoável, tê-lo-ia comprado sem hesitar e poupado o trabalho com a IA. Pagaria de bom grado por ele mais do que me custaram os tokens que gastei a criar o Zygos.

## O que funciona e o que só espero que funcione

Com honestidade: por agora, só o peso está verificado, em balanças OKOK/Chipsea. A minha balança não mede a impedância corporal, pelo que não vejo nela quaisquer valores de composição corporal a partir de uma medição real.

O Zygos está, no entanto, preparado para essas balanças. Se a balança enviar, além do peso, também a impedância, o programa calcula a partir dela outros valores, por exemplo gordura corporal ou metabolismo basal. Tal como em tudo o resto, na base de dados guarda-se apenas o valor em bruto e os números derivados calculam-se em tempo de execução. E como a impedância é um dado de entrada para uma estimativa, e não uma medição de gordura, o Zygos não a apresentará como sendo mais do que é.

De forma semelhante está preparado o suporte para balanças de outros fabricantes, por exemplo Xiaomi, Renpho ou Beurer. Escrevi-o com base em descrições públicas dos protocolos e verifiquei-o apenas em capturas de comunicação feitas por outra pessoa e em conversas simuladas. Se funcionam num exemplar real, não sei. O Zygos não é um produto comercial, por isso não me posso dar ao luxo de comprar várias balanças só para as experimentar. No macOS a aplicação funciona. Existem compilações para Windows e Linux, mas são recém-geradas e não testadas.

Quem quiser que a sua balança funcione no Zygos (pode ser também o próprio fabricante), terei todo o gosto em acrescentá-la ao programa e em corrigi-la. Sem alguma colaboração, porém, não vai ser possível. Basta emprestar a balança, ou iniciar uma gravação da comunicação e enviar-me o log com o que o visor mostrava. O procedimento está no README no GitHub.

O Zygos é gratuito, sob licença MIT, em [zygos.80.cz](https://zygos.80.cz/pt/).
