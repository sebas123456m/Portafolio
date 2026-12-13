# Sebastián Méndez — Portafolio interactivo

Portafolio de **Sebastián Méndez Montealegre**, Analista de Datos y BI en Bogotá, Colombia.

Es un mundo 3D medieval nocturno (Three.js) que se recorre en un carro de juguete: experiencia laboral, estudios y certificaciones, con recorrido automático, música generada en el navegador y un resumen clásico al final de la página.

## Ver localmente

```bash
py -m http.server 8000 --bind 127.0.0.1
```

Luego abre <http://localhost:8000/>.

## Estructura

- `index.html`: página, estilos y resumen inferior (`const portfolioData`).
- `world.js`: mundo 3D, paradas, recorrido y navegación.
- `music.js`: música medieval generada con Web Audio.
- `assets/`: logos, certificados (`assets/certs/`) y CV.

Más detalles de edición en `LEEME.txt`.
