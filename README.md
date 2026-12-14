# Red Eléctrica Didáctica

Simulador web interactivo desarrollado con HTML5, CSS3, JavaScript y gráficos vectoriales SVG para explorar la distribución de potencia eléctrica ($P = V \times I$) en una ciudad ante distintos escenarios cotidianos y de emergencia.

> **Demo en vivo:** (https://cindycastillo215.github.io/red-electrica-didactica/)

## Funcionalidades

* **13 escenarios aleatorios sin repetición:** incluye días normales, vacaciones, ola de calor, contingencia ambiental, terremoto y huracán, cada uno con distinta capacidad máxima en watts.
* **Control interactivo por edificio:** deslizadores SVG accesibles (ratón, táctil y teclado) con 5 niveles de potencia (`0` a `20 W`) para Hospital (`220 V`), Escuela (`220 V`), Planta industrial (`440 V`) y Casas (`127 V`).
* **Simulación eléctrica en tiempo real:** calcula voltaje ($V$) y corriente ($I$), refleja sobrecargas con caída de voltaje y parpadeo de luces, y activa un apagón con reinicio de fusible al superar en más de 10 % la capacidad disponible.
* **Indicador ambiental:** el humo de la planta industrial y el árbol indicador reaccionan dinámicamente al consumo industrial.
* **Retroalimentación inmediata:** calificación por estrellas, diagnóstico por edificio, efectos sonoros opcionales (Web Audio API) y modo de pantalla completa.


## Uso Local

1. Clona el repositorio:
   ```bash
   git clone [https://github.com/CindyCastillo215/red-electrica-didactica.git](https://github.com/CindyCastillo215/red-electrica-didactica.git)
   ```
2. Abre `index.html` directamente en cualquier navegador moderno.

## Tecnologías

* HTML5 y SVG
* CSS3
* JavaScript (ES6) y Web Audio API
