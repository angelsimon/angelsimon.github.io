---
title: "Lo que «Mientras escribo» de Stephen King enseña sobre escribir código"
date: 2026-10-03
author: Angel
layout: post
permalink: /mientras-escribo-y-el-codigo/
categories: [Lectura]
tags: [libros, stephen-king, código]
---

«Mientras escribo» (*On Writing*, 2000) es en parte autobiografía y en parte manual de escritura. Stephen King no pensaba en programadores cuando lo escribió, pero muchos de sus consejos se aplican casi palabra por palabra a escribir código. Está en mi [lista de libros](/mis-libros/) con un ❤️.

## Escribir con la puerta cerrada, reescribir con la puerta abierta

King recomienda escribir el primer borrador solo, sin mostrárselo a nadie, y recién en la reescritura abrir la puerta a otros lectores. En software es casi lo mismo: primero hacer que funcione, sin presión de opiniones ajenas; quizás no de la mejor manera ni con las tecnologías más modernas. Pero propio, entiendo lo que uno hizo. Después abrirse a colegas, a ver código de otro, a mejorarlo con una IA y a estar abierto a revisión y críticas. Mezclar las dos etapas suele terminar en código que nunca se termina o frustración por tratar de hacer algo muy complejo cuando se está comenzando.

## Segunda versión = primera versión − 10%

Es una de sus fórmulas más conocidas. Cada reescritura tiene que ser más corta que la anterior. Aplicado al código, la refactorización es justamente eso: borrar lo que sobra.

- Código muerto que "por las dudas" quedó comentado.
- Abstracciones que se crearon pensando en un futuro que nunca llegó.
- Comentarios que repiten lo que el código ya dice.

## El camino al infierno está empedrado de adverbios

Para King, los adverbios suelen ser la muleta de un verbo débil. En el código, la muleta es el nombre poco claro que necesita un comentario para entenderse:

{% highlight csharp %}
// Antes: hay que ir a ver la firma del método para entender la llamada
var d = ObtenerDatos(true, false, 3);

// Después: la llamada se explica sola
var pedidosPendientes = ObtenerPedidos(soloPendientes: true, incluirAnulados: false, ultimosDias: 3);
{% endhighlight %}

## Leer mucho y escribir mucho

> Si querés ser escritor, tenés que hacer dos cosas por encima de todo: leer mucho y escribir mucho.

Es el consejo central del libro y quizás el más útil para cualquier programador. Leer código ajeno, en proyectos de código abierto o en el trabajo de los compañeros, enseña tanto como escribirlo. No hay atajos: el oficio se construye con práctica.
