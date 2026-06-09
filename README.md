# 🔐 Encryp API Key

> CLI interactivo para **encriptar** y **desencriptar** API keys (o cualquier texto) usando **AES-256-CBC**.

Una herramienta de línea de comandos simple: corrés `node index.js`, elegís si querés encriptar o desencriptar, y el programa te guía paso a paso. La clave de cifrado se deriva de un password que se mantiene fuera del código, en un archivo `.env`.

---

## 📑 Tabla de contenidos

- [Características](#-características)
- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Configuración](#️-configuración)
- [Uso](#-uso)
  - [Encriptar](#encriptar)
  - [Desencriptar](#desencriptar)
- [¿Cómo funciona?](#-cómo-funciona)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Seguridad](#-seguridad)
- [Solución de problemas](#-solución-de-problemas)

---

## ✨ Características

- 🧭 **CLI interactivo** — te pregunta qué hacer y va pidiendo los datos.
- 🔒 **AES-256-CBC** con padding PKCS7, el estándar de cifrado simétrico.
- 🎲 **IV aleatorio** en cada operación → el mismo texto cifrado dos veces da resultados distintos.
- 🗝️ **Password fuera del código** — se lee de la variable de entorno `SECRET_PASSWORD` (vía `.env`).
- 📤 **Salida en hexadecimal** — fácil de copiar, pegar y almacenar.

---

## 📋 Requisitos

- [Node.js](https://nodejs.org/) **v20.6 o superior** (usa características modernas de `readline/promises`).
- npm (viene con Node).

---

## 🚀 Instalación

```bash
# 1. Cloná el repositorio
git clone https://github.com/abel1711/cli-encrypt.git
cd cli-encrypt

# 2. Instalá las dependencias
npm install
```

### Dependencias

| Paquete                                            | Para qué sirve                                          |
| -------------------------------------------------- | ------------------------------------------------------- |
| [`crypto-js`](https://www.npmjs.com/package/crypto-js) | Implementa el cifrado AES y el hash SHA256.        |
| [`dotenv`](https://www.npmjs.com/package/dotenv)       | Carga las variables del archivo `.env` automáticamente. |

---

## ⚙️ Configuración

El password de cifrado **no está en el código**: es obligatorio definirlo en un archivo `.env`.

```bash
# 1. Copiá la plantilla
cp .env.example .env

# 2. Editá .env y completá el valor
```

Tu archivo `.env` debe verse así:

```dotenv
SECRET_PASSWORD=tu-password-super-secreto
```

> ⚠️ **Importante:** el `.env` está incluido en el `.gitignore`, así que **nunca se sube al repositorio**. El password queda solo en tu máquina.

Si corrés el programa sin definir `SECRET_PASSWORD`, se detiene con un mensaje claro:

```
Falta la variable SECRET_PASSWORD. Definila en el archivo .env (ver .env.example).
```

---

## 💻 Uso

Arrancá el CLI con:

```bash
node index.js
```

Vas a ver el menú principal:

```
=== Encriptador de API Key ===

¿Qué querés hacer?
  1) Encriptar
  2) Desencriptar
Opción:
```

### Encriptar

Elegí la opción `1` e ingresá el texto. El programa devuelve el **IV** y la **API key encriptada**, ambos en hexadecimal:

```
Opción: 1

Texto a encriptar: 2558593-5d5d9f4f-3828-4947-a419-acf88f08ec8a

Resultado:
{
  "iv": "af846ab069cb0d9c82b88a9f035e0d92",
  "api_key": "55911c7c83716d6f740f17a1bb82af87..."
}
```

> 💡 Guardá **ambos** valores (`iv` y `api_key`). Los dos son necesarios para poder desencriptar después.

### Desencriptar

Elegí la opción `2` e ingresá el `IV` y la `api_key` que obtuviste al encriptar:

```
Opción: 2

IV (hex): af846ab069cb0d9c82b88a9f035e0d92
API key encriptada (hex): 55911c7c83716d6f740f17a1bb82af87...

Texto desencriptado:
2558593-5d5d9f4f-3828-4947-a419-acf88f08ec8a
```

> 🔑 La desencriptación solo funciona si el `SECRET_PASSWORD` es el **mismo** que se usó al encriptar.

---

## 🧠 ¿Cómo funciona?

```
                            SECRET_PASSWORD (.env)
                                     │
                                     ▼
                            SHA256(password)  ──►  clave AES de 256 bits
                                     │
              ┌──────────────────────┴──────────────────────┐
              ▼                                              ▼
        ENCRIPTAR                                      DESENCRIPTAR
              │                                              │
   texto + IV aleatorio                          iv + api_key (hex)
              │                                              │
        AES-256-CBC ──►  { iv, api_key }   ──►        AES-256-CBC
                              (hex)                          │
                                                             ▼
                                                      texto original
```

1. **Derivación de la clave:** el `SECRET_PASSWORD` se pasa por `SHA256`, que siempre devuelve 32 bytes (256 bits). Eso es exactamente lo que AES-256 necesita como clave.
2. **IV (vector de inicialización):** al encriptar se genera un IV aleatorio de 16 bytes. Por eso el mismo texto produce ciphertexts distintos cada vez — y por eso hay que guardarlo junto con el resultado.
3. **Cifrado AES-CBC:** modo CBC con padding PKCS7 (relleno estándar para completar el último bloque).
4. **Salida en hex:** tanto el IV como el texto cifrado se devuelven en hexadecimal, fáciles de almacenar y transmitir.
5. **Desencriptado:** con el mismo password (misma clave) y el mismo IV, AES revierte el proceso y recupera el texto original.

---

## 📂 Estructura del proyecto

```
encryp-api-key/
├── index.js            # CLI interactivo + lógica de encrypt/decrypt (comentado)
├── .env                # Tu password real (NO se sube — ignorado por git)
├── .env.example        # Plantilla del .env (sí se sube)
├── .gitignore          # Ignora node_modules, .env y logs
├── package.json        # Metadata y dependencias
└── README.md           # Este archivo
```

---

## 🛡️ Seguridad

- 🔐 El password **nunca** vive en el código: solo en tu `.env` local, que está fuera del control de versiones.
- 🚫 El `.gitignore` evita subir `node_modules/`, `.env` y archivos `*.log`.
- ♻️ Cada encriptación usa un **IV nuevo y aleatorio**, lo que evita patrones reconocibles en los datos cifrados.
- ⚠️ AES-CBC garantiza **confidencialidad** pero no **autenticidad** (no detecta si el ciphertext fue alterado). Para casos que requieran integridad, considerá un modo autenticado como **AES-GCM**.

---

## 🩺 Solución de problemas

| Problema                                                  | Causa probable / Solución                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `Falta la variable SECRET_PASSWORD`                       | No creaste el `.env` o está vacío. Copiá `.env.example` a `.env` y completá el valor. |
| `Cannot find package 'crypto-js'`                         | Faltó instalar dependencias. Corré `npm install`.                                    |
| Desencripta y devuelve vacío / texto raro                 | El `SECRET_PASSWORD`, el `IV` o la `api_key` no coinciden con los del cifrado original. |
| El menú no responde a las opciones                        | Asegurate de correrlo en una **terminal real** (`node index.js`), no por pipe/redirección. |

---

<div align="center">

Hecho con 🔐 y Node.js

</div>
