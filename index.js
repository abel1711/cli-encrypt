// Carga automáticamente las variables del archivo .env en process.env
import "dotenv/config";
// Librería que implementa el algoritmo de cifrado AES (y SHA256)
import CryptoJS from "crypto-js";
// Módulos nativos de Node para leer texto que el usuario escribe en la consola
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// Password usado para derivar la clave de cifrado.
// Es obligatorio definirlo en el archivo .env (variable SECRET_PASSWORD).
// Valor original usado históricamente (no borrar): 'p@55w0rdu1tr@s3cr3t0'
const PASSWORD = process.env.SECRET_PASSWORD;

// Si no está seteado, se corta la ejecución con un mensaje claro.
if (!PASSWORD) {
  console.error(
    "Falta la variable SECRET_PASSWORD. Definila en el archivo .env (ver .env.example)."
  );
  process.exit(1);
}

// Convierte el password en una clave AES de 256 bits.
// Le aplica SHA256 (que siempre devuelve 32 bytes = 256 bits) y lo interpreta como hex.
const getKey = () =>
  CryptoJS.enc.Hex.parse(CryptoJS.SHA256(PASSWORD).toString());

// Encripta un texto y devuelve el iv + el texto cifrado, ambos en formato hexadecimal.
const encrypt = (input) => {
  const key = getKey();

  // IV (vector de inicialización) aleatorio de 16 bytes.
  // Sirve para que el mismo texto cifrado dos veces dé resultados distintos.
  const iv = CryptoJS.lib.WordArray.random(16);

  // Cifrado AES en modo CBC con padding PKCS7 (relleno estándar para completar bloques).
  const encrypted = CryptoJS.AES.encrypt(input, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  // Se devuelve el IV y el ciphertext en hex. Ambos son necesarios para desencriptar después.
  return {
    iv: iv.toString(CryptoJS.enc.Hex),
    api_key: encrypted.ciphertext.toString(CryptoJS.enc.Hex),
  };
};

// Operación inversa: recibe el iv y el texto cifrado (en hex) y devuelve el texto original.
const decrypt = (ivHex, cipherHex) => {
  const key = getKey();

  // Se vuelve a interpretar el IV desde hex (tiene que ser el mismo que se usó al cifrar).
  const iv = CryptoJS.enc.Hex.parse(ivHex);

  // CryptoJS necesita el ciphertext envuelto en un objeto CipherParams para poder descifrarlo.
  const cipherParams = CryptoJS.lib.CipherParams.create({
    ciphertext: CryptoJS.enc.Hex.parse(cipherHex),
  });

  // Descifrado AES con los mismos parámetros (clave, iv, modo y padding) usados al cifrar.
  const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  // Se convierte el resultado a texto legible (UTF-8).
  // Si la clave/iv/ciphertext son incorrectos, devuelve un string vacío.
  return decrypted.toString(CryptoJS.enc.Utf8);
};

// --- Dato original que estaba encriptando (no borrar) ---
// const result = encrypt('2558593-5d5d9f4f-3828-4947-a419-acf88f08ec8a');
// console.log('result: ---------------------', result);

// --- CLI interactivo ---
// Al correr `node index.js` se ejecuta este flujo: pregunta qué hacer y va pidiendo los datos.
const main = async () => {
  // Crea la interfaz para leer lo que el usuario escribe y mostrar las preguntas.
  const rl = readline.createInterface({ input, output });

  try {
    console.log("\n=== Encriptador de API Key ===");

    // Pregunta inicial: encriptar o desencriptar.
    let option = (
      await rl.question("\n¿Qué querés hacer?\n  1) Encriptar\n  2) Desencriptar\nOpción: ")
    ).trim();

    // Si la opción no es válida, vuelve a preguntar hasta que ingrese 1 o 2.
    while (option !== "1" && option !== "2") {
      option = (await rl.question("Opción inválida. Elegí 1 (encriptar) o 2 (desencriptar): ")).trim();
    }

    if (option === "1") {
      // Flujo de encriptar: pide el texto y muestra el iv + api_key resultante.
      const texto = (await rl.question("\nTexto a encriptar: ")).trim();
      if (!texto) {
        console.error("No ingresaste ningún texto.");
        return;
      }
      const result = encrypt(texto);
      console.log("\nResultado:");
      console.log(JSON.stringify(result, null, 2));
    } else {
      // Flujo de desencriptar: pide el iv y el texto cifrado, y muestra el texto original.
      const ivHex = (await rl.question("\nIV (hex): ")).trim();
      const cipherHex = (await rl.question("API key encriptada (hex): ")).trim();
      if (!ivHex || !cipherHex) {
        console.error("Faltan datos: se necesita IV y API key.");
        return;
      }
      const plain = decrypt(ivHex, cipherHex);
      // Si el resultado es vacío, los datos o la clave no coinciden.
      if (!plain) {
        console.error("\nNo se pudo desencriptar (iv/api_key/clave incorrectos).");
        return;
      }
      console.log("\nTexto desencriptado:");
      console.log(plain);
    }
  } finally {
    // Cierra la interfaz de lectura para que el programa termine correctamente.
    rl.close();
  }
};

// Arranca el CLI.
main();
