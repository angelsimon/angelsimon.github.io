---
title: "Punteros en C++ explicados con una biblioteca"
date: 2026-08-11
author: Angel
layout: post
permalink: /punteros-en-cpp/
categories: [Programación]
tags: [cpp, docencia]
---

Los punteros suelen ser el primer gran obstáculo de quienes aprenden C++. La sintaxis con `&` y `*` confunde, pero la idea de fondo es simple. Una analogía que suele funcionar en clase es pensar la memoria como una biblioteca.

## La analogía

- La **memoria** es una biblioteca enorme, con estantes numerados.
- Una **variable** es un libro guardado en un estante.
- La **dirección** de la variable es la ubicación del estante.
- Un **puntero** es una ficha del catálogo: no es el libro, sino un papel donde está anotado en qué estante encontrarlo.

## & y * en código

{% highlight cpp %}
#include <iostream>
using namespace std;

int main() {
    int libro = 42;        // el "libro" guardado en un estante
    int* ficha = &libro;   // la ficha anota en qué estante está

    cout << "Valor: " << libro << endl;
    cout << "Direccion: " << ficha << endl;
    cout << "Lo que hay en esa direccion: " << *ficha << endl;

    *ficha = 7;            // cambiamos el libro a través de la ficha
    cout << "Nuevo valor: " << libro << endl;   // 7
    return 0;
}
{% endhighlight %}

| Expresión | Significado |
|---|---|
| `&x` | La dirección de `x` (dónde está el estante) |
| `int* p` | `p` guarda la dirección de un `int` (una ficha) |
| `*p` | El valor guardado en esa dirección (el libro) |
| `nullptr` | Un puntero que no apunta a nada (una ficha en blanco) |

## Punteros y funciones

Cuando pasamos una variable común a una función, la función recibe una copia. Si le pasamos un puntero, puede modificar el original. El ejemplo clásico es intercambiar dos valores:

{% highlight cpp %}
void intercambiar(int* a, int* b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}

int main() {
    int x = 1, y = 2;
    intercambiar(&x, &y);
    // ahora x vale 2 e y vale 1
    return 0;
}
{% endhighlight %}

## Errores comunes

1. **Usar un puntero sin inicializar.** Apunta a cualquier lugar de la memoria. Si no tiene un valor todavía, inicializalo con `nullptr`.
2. **Desreferenciar `nullptr`.** Leer `*p` cuando `p` es `nullptr` hace que el programa termine con error. Conviene verificarlo antes.
3. **Confundir `*` en la declaración con `*` en el uso.** En `int* p` el asterisco indica el tipo; en `*p = 5` significa "lo que hay en esa dirección".

Con la analogía de la biblioteca en mente, la mayoría de estos errores se vuelven más fáciles de detectar: buscar un libro con una ficha en blanco nunca termina bien.
