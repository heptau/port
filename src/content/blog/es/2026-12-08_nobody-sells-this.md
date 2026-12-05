---
title: "Pagaría por esto. Nadie lo vende."
description: "Quería un programa sencillo para una báscula inteligente y habría pagado por él sin problema. No existe ninguno, así que escribí Zygos."
locale: "es"
categories: ["Software Engineering"]
tags: ["zygos", "bluetooth", "privacidad", "ia", "código abierto"]
image: "/images/2026-12-08_zygos-overview-en.webp"
date: 2026-12-08
draft: false
translation_id: "2026-12-08_1"
---

Tengo una báscula inteligente, una familia y ganas de hacer una sola cosa: subirme a la báscula y ver el número. El resto me gustaría dejárselo a un programa. Pagaría gustosamente por él una sola vez. Pero un programa así no lo vende nadie.

## Lo que me ofreció el fabricante

Ya tenía la báscula, así que empecé por la aplicación oficial del fabricante. Soporta varios usuarios, eso no se le puede negar. Lo demás ya es peor.

El registro formalmente no es obligatorio, pero se hace solo en segundo plano. Es decir, estoy registrado en algún sitio sin haber pulsado nada. Mis mediciones se guardan en una nube que no elegí, y se trata de datos de salud de toda la familia, niños incluidos. Y encima, publicidad: al arrancar, al exportar y probablemente en otros lugares con los que no me topé.

Pero lo que más me llamó la atención fue otra cosa. La aplicación muestra veinte datos distintos. Queda estupendo, hasta que te das cuenta de cómo se generan. La báscula mide un solo número. La estatura del perfil está desactualizada. Todo lo demás es una estimación construida sobre esos dos datos de entrada. Veinte números que parecen mediciones y que en realidad son un dato y otro obsoleto. En un adulto, eso solo confunde. En un niño que crece cada mes, es sencillamente incorrecto.

## Lo que encontré fuera de eso

Busqué alternativas. Aparte de la aplicación oficial, encontré una sola: una aplicación para Android con licencia GPL. Yo uso iOS.

La licencia GPL me permitiría modificarla. Pero portarla a iOS, o convertirla en una aplicación de escritorio, daría más trabajo que escribir una propia desde cero. Es un momento curioso: el código libre existe y, aun así, es más rápido empezar de nuevo.

## Lo que no me entra en la cabeza

Lo entendería si las básculas inteligentes no se vendieran. Pero se venden. No conseguí encontrar cifras exactas; un dato fiable sobre las unidades vendidas no está disponible gratis en ninguna parte. Aun así, basta con abrir cualquier tienda online checa y encontrarás decenas de modelos desde unos pocos cientos de coronas, y todos emiten por Bluetooth, en esencia, lo mismo que lee Zygos. Es decir, el hardware está listo, la oferta es amplia, y software decente y terminado no lo hace nadie.

Una posible explicación: el fabricante de la báscula vende la báscula. La aplicación es una partida de costes, y la nube con publicidad es una forma de pagarla al menos un poco. A nadie le sale a cuenta hacer un programa sin cuenta, sin nube y sin publicidad, y venderlo por un precio único. Ese mercado es demasiado pequeño para una empresa y demasiado laborioso para un particular.

## Así que lo escribí

Zygos es un monitor local de básculas inteligentes para toda la casa. Escucha las emisiones Bluetooth de la báscula y guarda las mediciones en una base de datos SQLite en mi disco. Sin cuenta, sin nube, sin telemetría.

Al final me decidí por una aplicación de escritorio con interfaz web. El motivo es sencillo: a futuro quiero que Zygos pueda correr de forma permanente en un servidor, sin tener que arrancar nada antes de pesarse. Y que cualquiera de la casa pueda ver los resúmenes desde su teléfono o su ordenador. El servidor web ya está en la aplicación y funciona, pero por defecto está desactivado y todo es accesible solo desde ese único equipo. Cuando lo activo, decido en qué puerto y desde qué direcciones se puede conectar, y los navegadores tienen por defecto solo lectura.

![Resumen de una persona en Zygos: última medición, peso, IMC y un gráfico con el rango habitual para esa edad (ejemplo con datos ficticios)](/images/2026-12-08_zygos-overview-en.webp)

En la imagen hay datos de ejemplo ficticios, no mis mediciones.

Las funciones nacieron de las objeciones de la introducción. La decisión más importante es que en la base de datos solo se guardan las mediciones en bruto. Todo lo demás, es decir, el IMC, la composición corporal, el metabolismo basal y el peso ideal, se calcula al vuelo. Así, cuando alguien inventa una fórmula mejor, mejora todo el historial, y no solo los pesajes futuros. Con la estatura se procede igual: Zygos no la guarda como un único número en el perfil, sino como una serie temporal con una estimación según las tablas de crecimiento de la WHO. Por eso, en los niños no muestra el rango de IMC de adultos, que en un niño no significa nada, sino el percentil según edad y sexo, y en el gráfico se ve cómo se mueven el peso y la estatura respecto al rango habitual.

Un hogar con una sola báscula significa que se sube más de una persona. Zygos reconoce a la persona por su historial de peso. Cuando no está seguro, no asigna la medición a ciegas, sino que la deja en la cola de no asignadas y yo la asigno con un clic, y la asignación se puede corregir en cualquier momento. Las propias básculas se tratan de forma parecida. Cada una tiene su calibración (desplazamiento y escala), que también se puede fijar a partir de un peso conocido, y una báscula nueva espera aprobación antes de que sus mediciones empiecen a contar.

Para que los datos no queden encerrados, Zygos sabe importar desde JSON y CSV, y también desde el historial de la aplicación original, permite introducir mediciones a mano y exportar a Markdown por separado para cada persona. Incluye además un servidor MCP, porque a la pregunta «¿cómo ha cambiado mi peso en medio año?» se le puede preguntar a un agente de IA sin tener que leer gráficos. Y para que también puedan usarla otros, está traducida a nueve idiomas y tiene tema claro y oscuro.

El desarrollo, al final, fue sorprendentemente fluido. Salió sobre ruedas y no hubo ningún retraso. Le dediqué dos días, y solo por las tardes. Lo que más tardó fue descubrir que mi báscula no mide ninguna impedancia. Primero lo deduje de lo que emite la báscula, y después lo verifiqué con cálculos a partir de los datos que mostraba la aplicación oficial. Y esa es una conclusión que encaja con la introducción: la aplicación muestra datos de composición corporal de una báscula que no mide nada de eso.

En conjunto, se ve que aquí algo está cambiando. Hace unos años habría tardado meses en escribir un programa así y probablemente lo habría dejado. Con IA se convirtió en un proyecto de unos pocos días, y lo digo literalmente. Hay miles de necesidades tan específicas para las que un producto no es rentable. Lo único nuevo es el precio al que uno mismo puede resolverlas.

Si hace una semana alguien me lo hubiera ofrecido por un precio único razonable, lo habría comprado sin dudar y me habría ahorrado el trabajo con la IA. Habría pagado sin problema más de lo que me costaron los tokens que gasté en crear Zygos.

## Qué funciona y qué solo espero que funcione

Con franqueza: de momento solo está verificado el peso en básculas OKOK/Chipsea. Mi báscula no mide la impedancia corporal, así que con ella no veo ningún dato de composición corporal procedente de una medición real.

Pero Zygos está preparado para esas básculas. Si la báscula, además del peso, envía también la impedancia, el programa calcula a partir de ella otros datos, por ejemplo la grasa corporal o el metabolismo basal. Igual que con todo lo demás, en la base de datos se guarda solo el valor en bruto y los números derivados se calculan al vuelo. Y como la impedancia es un insumo para una estimación, no una medición de grasa, Zygos no la hará pasar por algo más de lo que es.

De forma parecida está preparado el soporte para básculas de otros fabricantes, por ejemplo Xiaomi, Renpho o Beurer. Lo escribí a partir de descripciones públicas de los protocolos y lo verifiqué solo con capturas de comunicación que hizo otra persona y con conversaciones simuladas. Si funcionan en un aparato real, no lo sé. Zygos no es un producto comercial, así que no puedo permitirme comprar básculas distintas solo para probarlas. En macOS la aplicación funciona. Las compilaciones para Windows y Linux existen, pero son recién generadas y no están probadas.

Si quieres que tu báscula funcione en Zygos (incluso si eres el fabricante), con gusto la añadiré al programa y la corregiré. Pero sin algo de colaboración no saldrá. Basta con prestarme una báscula, o ejecutar el registro de la comunicación y enviarme el log con lo que mostraba la pantalla. El procedimiento está en el README de GitHub.

Zygos es gratis, con licencia MIT, en [zygos.80.cz](https://zygos.80.cz/es/).
