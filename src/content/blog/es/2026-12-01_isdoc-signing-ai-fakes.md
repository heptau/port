---
title: "Una factura en la que ya no se puede confiar: cómo firmar y verificar ISDOC directamente en el navegador"
description: "Hoy la IA falsifica de forma convincente casi cualquier cosa en cuestión de segundos, facturas incluidas. La firma electrónica de ISDOC, el estándar checo de facturación electrónica, es la respuesta que existe desde hace años. Cómo nació isdoc.80.cz, un visor y firmador de ISDOC."
locale: "es"
categories: ["Standards & Society", "AI"]
date: 2026-12-01
tags: ["ISDOC", "facturación electrónica", "firma electrónica", "XMLDSig", "PWA", "IA", "código abierto"]
draft: false
image: "/images/2026-12-01_isdoc-viewer.webp"
translation_id: "2026-12-01_1"
---

Hace unos años, si te llegaba una factura en PDF, lo más probable era que fuera auténtica. Falsificarla era posible, pero exigía tiempo, algo de maña y, además, un motivo. Hoy basta con subir la factura original a cualquier herramienta de IA, escribir «cambia el número de cuenta y el importe» y en unos segundos tienes un documento idéntico: la misma tipografía, el mismo logotipo, la misma alineación. Nadie, ni el contable, ni el banco, ni tú, lo distingue a simple vista.

Y no hablo solo de facturas. Hoy no se puede fiarse de casi nada que llegue en forma de imagen: una foto, un escaneo, una captura de pantalla o un PDF. La voz se clona con unos pocos segundos de grabación, y ni siquiera una videollamada es del todo segura. Para las facturas es especialmente incómodo, porque detrás hay dinero. El fraude en el que alguien suplanta el número de cuenta de un proveedor existía ya sin IA. Pero ahora es barato, rápido y perfectamente convincente.

La buena noticia es que la respuesta existe y en Chequia la tenemos desde hace mucho. Simplemente se usa poco.

## Electronización allí donde se pueda

Soy un gran fan de la electronización. Allí donde se pueda sustituir el papel, la reescritura y la «revisión manual» por datos legibles por máquina, estoy a favor. Y la facturación era uno de los sitios que más me ilusionaban. Una factura es, en esencia, un registro estructurado: proveedor, cliente, líneas, tipos de IVA, importes, forma de pago. Enviarlo como una imagen que luego alguien (o un OCR) vuelve a teclear en la contabilidad es un rodeo inútil. Se cometen errores cada vez que la información se reescribe.

Así que cuando apareció el estándar **ISDOC**, me entusiasmé. ISDOC es el estándar checo de facturación electrónica: básicamente un archivo XML que contiene todos los datos de la factura en formato legible por máquina. Nació bajo el paraguas de [ICT Unie](https://ictu.cz) (antes SPIS) y desde 2021 lo gestiona el Ministerio del Interior. Se basa en esquemas XML, así que se puede comprobar automáticamente si el documento está bien construido. Existe también la variante **ISDOCX**, un archivo comprimido en el que junto a la factura se incluye, por ejemplo, el PDF u otros anexos.

## Cómo conocí ISDOC en UOL

Cuando surgió ISDOC yo trabajaba en [UOL](https://www.uol.cz), que era (y sigue siendo) la mayor empresa contable de Chequia. Así que lo implementé enseguida. No se trataba solo de que las facturas pudieran exportarse a ISDOC. Formaba parte también el **intercambio automático de facturas entre clientes de UOL**: cuando un cliente emitía una factura a otro, el documento viajaba entre ambos de forma automática y nadie tenía que reescribir nada. Y la propia UOL usaba ISDOC al facturar a sus clientes, igual que algunos otros proveedores.

Era una de esas cosas que da gusto programar: el estándar es claro, el resultado se ve enseguida y, sobre todo, ahorra trabajo de verdad a todas las partes.

## El visor que nunca llegó a existir

Ya entonces echaba en falta una cosa: un **visor de archivos ISDOC** como Dios manda. Existían algunos, pero prácticamente solo para Windows. Yo trabajaba en macOS y en la empresa usábamos Linux. Quien recibía un ISDOC por correo tenía dos opciones: abrirlo como XML (que no sirve de nada) o tener a mano un programa de contabilidad.

Dejé algo a medias, pero no lo terminé. Como suele pasar, siempre había algo más importante. Aunque la idea se quedó en mi cabeza.

## Y ahora, por fin terminado

Hoy tengo a mano asistentes de IA capaces, que convierten el «algún día me gustaría hacerlo» en «está listo en unos días». Así que retomé el visor y lo llevé bastante más lejos de lo que había planeado entonces. El resultado está en **[isdoc.80.cz](https://isdoc.80.cz)**.

Es una **aplicación PWA**. Puedes usarla directamente en la web o instalarla en tu ordenador desde el navegador, y entonces funciona también sin conexión. Los archivos no se suben a ninguna parte: todo ocurre en tu dispositivo.

![El visor ISDOC en isdoc.80.cz: avisos verdes de documento válido y firma válida, opciones de aspecto de la factura y de pago QR, y la vista previa de la factura](/images/2026-12-01_isdoc-viewer.webp)

Actualmente puede:

- **abrir y mostrar** archivos `.isdoc` e `.isdocx` (de un archivo comprimido se pueden descargar los anexos), en cualquier sistema: Windows, macOS y Linux
- **comprobar que el documento es válido**, es decir, que cumple los esquemas XSD oficiales de ISDOC. La aplicación muestra la versión del documento y una lista de errores con los números de línea
- **verificar la firma electrónica** del documento: si la firma corresponde al contenido, y mostrar los detalles del certificado con el que se firmó, incluida su huella; puedes guardar un certificado concreto entre los de confianza
- **mostrar el código QR de pago**, tanto el QR de pago checo como el SEPA QR para euros
- **firmar la factura** (de esto hablo enseguida)

Tiene ocho idiomas, modo oscuro y unas cuantas opciones de aspecto de la factura. Pero lo principal son dos cosas en torno a la firma.

## Qué muestra la verificación de la firma y qué no

La firma electrónica de ISDOC es una firma de documento XML (XMLDSig). Se añade directamente al archivo y contiene dos cosas esenciales: una suma de control del contenido y la firma de esa suma con la clave privada de quien firma. Si alguien cambia después de la firma aunque sea un solo carácter, por ejemplo el número de cuenta, **la firma deja de cuadrar**.

La aplicación lo comprueba y muestra quién firmó el documento, quién emitió el certificado, su vigencia y cuándo se firmó. En la web encontrarás archivos de muestra, entre ellos una **factura modificada después de la firma**, donde se ve cómo es esa verificación cuando alguien intenta alterar la factura.

Y ahora, con honestidad, lo que la aplicación **no puede hacer**: verificar la **fiabilidad del certificado**, es decir, que lo haya emitido una autoridad de certificación reconocida y que no esté revocado. Eso, por desgracia, queda fuera del alcance de una aplicación web en el navegador. La aplicación te dice «el contenido corresponde a la firma y lo firmó este certificado», pero si debes fiarte de ese certificado lo tienes que valorar tú (o comprobarlo en una herramienta que sí pueda). Prefiero decirlo claro antes que prometer «verificado» donde no sería cierto.

### Lista propia de certificados de confianza

Pero en la práctica la confianza suele ser distinta de «una cadena hasta la autoridad raíz». A tu proveedor lo conoces. Sabes que sus facturas te llegan siempre firmadas con el mismo certificado, y una vez puedes comprobarlo, por ejemplo, por teléfono o en persona.

Por eso añadí la posibilidad de **guardar un certificado concreto entre los de confianza**. En los detalles de la firma hay un botón *Confiar en este certificado*. Si lo usas, el siguiente documento firmado con el mismo certificado se mostrará directamente como válido y de confianza, sin tener que decidir de nuevo.

Un detalle importante: el certificado se identifica por su **huella (SHA-256 fingerprint)**, no por el nombre. Un atacante puede fabricar un certificado con el mismo nombre que tu proveedor, pero no uno con la misma huella. Por eso la aplicación muestra la huella junto a la firma, y el mismo valor aparece en el diálogo de firma, de modo que puedes compararlo con el proveedor.

Eso sí, es **tu lista personal, no una verificación ante una autoridad de certificación**. Se guarda solo en este navegador y no se sincroniza con nada. Evalúa «este es el certificado en el que decidí confiar», no «este certificado está reconocido legalmente y no está revocado». Ni más ni menos.

Cuando imprimes una factura firmada, la aplicación puede añadir a la impresión una nota sobre la firma: quién firmó, cuándo, la huella del certificado y la huella (SHA-256) del archivo. Así, la copia en papel siempre se puede vincular al original electrónico.

## Firmar: cuando tu contabilidad no puede

La segunda función de la web que puede venir bien es **firmar** un archivo ISDOC ya terminado. El botón *Firmar* está junto al botón Imprimir.

¿Por qué querría alguien hacerlo? Dos casos típicos:

- Usas una **contabilidad en la nube** a la que no te atreves a confiar tu firma electrónica. Es, por cierto, una precaución razonable: la clave privada es tu firma y no hay motivo para guardarla en ningún sitio.
- Tu contabilidad **no sabe firmar ISDOC**. Genera la factura, pero no añade la firma.

En ambos casos descargas el ISDOC terminado, lo firmas aquí y lo envías al cliente. La clave se queda contigo: la aplicación la guarda en el navegador como una clave no exportable y no se envía a ninguna parte. Una nota práctica: el certificado se añade desde archivos PEM (certificado y clave privada sin cifrar), así que para esto conviene usar un **certificado independiente destinado a la facturación** y no el personal que usas para otras cosas.

La firma se añade al archivo como un XMLDSig estándar, así que otras herramientas también pueden verificarla. Un documento ya firmado la aplicación no lo firma por segunda vez, porque la segunda firma invalidaría la primera.

## Por qué tiene sentido justo ahora

La firma no dice nada sobre si la factura es **veraz**. Se puede firmar también un disparate. Pero dice dos cosas que importan: que el contenido **no lo cambió nadie tras la firma** y que lo firmó **el titular de una clave concreta**. Justo lo que la IA sabe falsificar en una imagen o un PDF no lo falsifica en un XML firmado, porque no tiene la clave.

En una época en la que la IA transforma de forma convincente cualquier cosa en cualquier otra en pocos instantes, una factura firmada electrónicamente es una decisión bastante sensata. No es ninguna tecnología nueva. Es una tecnología que lleva años ahí y que, combinada con ISDOC, se puede usar hoy, gratis y sin un programa especial.

La firma tiene un punto débil que conviene conocer: protege solo a quien **de verdad la comprueba**. Una factura firmada cuya firma nadie verifica no sirve de nada. Y una factura sin firmar no se distingue en nada de una falsificación. Así que, mientras tu software contable no compruebe las firmas por sí mismo, sigue valiendo la vieja y buena regla: **si un proveedor te comunica por correo un cambio de número de cuenta, verifícalo por otro canal antes de pagar**, por ejemplo llamando tú al proveedor a un número que ya conoces. Lo importante es que la llamada la inicies tú, no quien te escribió. La firma, eso sí, abarata y simplifica esa comprobación: en lugar de «parece que está bien», tienes una respuesta inequívoca sobre si el documento cuadra.

## Pruébalo

Si trabajas con archivos ISDOC, echa un vistazo a **[isdoc.80.cz](https://isdoc.80.cz)**. Encontrarás facturas de muestra (firmada, sin firmar y modificada tras la firma), así que puedes probarlo todo sin subir nada. El código fuente está en [GitHub](https://github.com/heptau/isdoc) bajo licencia MIT, así que las ideas, los errores y otros diseños de factura son bienvenidos.

Y si no usas ISDOC, quizá sea el momento de plantearte si de tu facturación se puede eliminar el «PDF como prueba».
