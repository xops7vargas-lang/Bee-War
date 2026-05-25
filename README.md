# 🐝 BEE WAR

**Un shmup arcade cybernético con mecánicas de recolección por orden de colores**

![BEE WAR](https://img.shields.io/badge/status-active-brightgreen)
![Phaser 3](https://img.shields.io/badge/Phaser-3.87-purple)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)

> Desarrollado por [XOPS7VARGAS](https://github.com/XOPS7VARGAS)

---

## 🎮 Descripción

**BEE WAR** es un shoot 'em up (shmup) de estilo arcade cybernético, construido con **Phaser 3**. Controlas a una abeja mecánica con lentes de aviador que debe recolectar polen por orden de color mientras lucha contra enjambres de insectos robóticos.

### Características principales

- ⚔️ **Combate dinámico** contra 5 tipos de enemigos con IA única
- 🌸 **Recolección secuencial** de polen por orden de colores
- 🧩 **Puzzles por nivel** (llaves, interruptores, memoria, reliquias)
- 🐻 **Jefe final** — Oso Mecánico "Ursa Mechanica" con 3 fases
- 🎯 **4 tipos de armas** con disparo multidireccional
- 🛡️ **Escudo de energía**, dash y stinger cuerpo a cuerpo
- 📈 **Sistema de progresión** con niveles y mejora de armas
- 🎨 **5 niveles** con ambientaciones únicas (Pradera, Bosque, Cueva, Cañón, Jardín)

---

## 🎯 Objetivo

Vuela a través de cada nivel recolectando polen en el **orden de colores** indicado en el HUD. Entrega el polen en la **COLMENA** para avanzar. ¡Enfréntate al Oso Mecánico en el nivel final!

---

## 🕹️ Controles

| Tecla | Acción |
|-------|--------|
| **Flechas / WASD** | Movimiento |
| **Z** | Disparar |
| **↑ / ↓ + Z** | Apuntar arriba/abajo |
| **X** | Stinger (ataque cuerpo a cuerpo) |
| **C** | Dash (esquivar) |
| **SHIFT** | Escudo |
| **ESPACIO** | Volar (gasta energía) |
| **1-4** | Seleccionar arma |

---

## 🚀 Cómo jugar

1. Abre `index.html` en tu navegador (o desde [GitHub Pages](https://xops7vargas.github.io/beewar))
2. Presiona **START**
3. Recolecta polen del color indicado (arriba del HUD)
4. Entrega el polen en la COLMENA
5. Supera los puzzles para abrir el camino
6. ¡Vence al Oso Mecánico!

---

## 🏗️ Estructura del proyecto

```
📦 beewar/
├── 📄 index.html          # Punto de entrada
├── 📁 css/
│   └── 📄 style.css       # Estilos retro arcade
├── 📁 js/
│   ├── 📄 game.js         # Lógica principal del juego
│   ├── 📄 sprites.js      # Generación procedural de sprites
│   └── 📄 audio.js        # Sistema de audio (Web Audio API)
└── 📄 README.md
```

### Dependencias

- **Phaser 3.87** — Framework de juegos (CDN)
- **Web Audio API** — Síntesis de sonido procedural
- **Press Start 2P** — Fuente pixel art (Google Fonts)

---

## 🎨 Niveles

| Nivel | Nombre | Bioma | Puzzle | Enemigos |
|-------|--------|-------|--------|----------|
| 1 | MEADOW | Pradera 🌅 | Llave dorada | Wasp, Thief |
| 2 | FOREST | Bosque 🌲 | Interruptores | Wasp, Hornet, Thief |
| 3 | CAVE | Cueva 🌋 | Memoria | Wasp, Hornet, Spider, Thief |
| 4 | CANYON | Cañón 🏜️ | Reliquias | Hornet, Spider, Mantis, Thief |
| 5 | VS OSO | Jardín 🌸 | — | **Oso Mecánico** 🐻 |

---

## 🤖 Enemigos

- **Wasp** — Avispa exploradora, roba polen
- **Hornet** — Avanzada, dispara en abanico
- **Spider** — Telarañas ralentizantes
- **Mantis** — Esquiva y ataca con ondas de energía
- **Thief** — Roba polen del suelo y del jugador
- **Mine** — Peligro ambiental (rocas, estalactitas, esporas)

---

## 🛠️ Desarrollo

### Prerrequisitos

- Navegador moderno (Chrome, Firefox, Edge)
- Servidor local (opcional, para audio)

### Para desarrollo local

```bash
# Clonar repositorio
git clone https://github.com/XOPS7VARGAS/beewar.git
cd beewar

# Servir con Python (opcional, necesario para audio en algunos navegadores)
python3 -m http.server 8000

# Abrir en navegador
open http://localhost:8000
```

---

## 📝 Licencia

Este proyecto es **open source**. Siéntete libre de forkear, modificar y compartir.

---

## 🙏 Créditos

- **XOPS7VARGAS** — Desarrollo, arte, sonido y diseño
- **Phaser Team** — Framework de juegos
- **Inspiración** — Clásicos arcade como Galaga, Twin Bee y la estética Neo Geo

---

<div align="center">
  <sub>Hecho con ❤️ y mucho ☕</sub>
</div>
