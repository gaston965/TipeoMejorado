# Blueprint: Aplicación de Bloqueo de Contenido con Base de Datos

## Descripción General

Esta es una aplicación web que permite a los usuarios pegar texto y leerlo durante un tiempo determinado. Una vez que el temporizador expira, el contenido se bloquea.

Esta versión integra una base de datos de Firebase (Firestore) para permitir a los usuarios guardar los textos que pegan en la aplicación.

## Plan de Implementación

1.  **Configurar Firebase:**
    *   Agregar los scripts del SDK de Firebase a `index.html`.
    *   Crear un archivo `firebase-config.js` para la configuración de Firebase.
    *   Crear un archivo `.gitignore` para proteger las credenciales de Firebase.

2.  **Guardar Texto en Firestore:**
    *   Agregar un botón "Guardar" en `index.html`.
    *   En `main.js`, agregar una función para guardar el contenido del área de texto en una colección de Firestore cuando se haga clic en el botón "Guardar".

3.  **Mostrar Textos Guardados:**
    *   Agregar una sección en `index.html` para mostrar una lista de los textos guardados.
    *   En `main.js`, agregar una función para obtener y mostrar los textos guardados desde Firestore.
    *   Añadir funcionalidad para cargar un texto guardado de nuevo en el área de texto principal.
    *   Añadir funcionalidad para eliminar textos guardados.

4.  **Actualizar Estilos:**
    *   Añadir estilos a `style.css` para los nuevos elementos de la interfaz.

## Estructura del Proyecto

*   `index.html`: La página principal de la aplicación.
*   `style.css`: Estilos para la aplicación.
*   `main.js`: Lógica de la aplicación, incluida la interacción con Firebase.
*   `firebase-config.js`: Configuración de Firebase (este archivo no se subirá al control de versiones).
*   `.gitignore`: Para excluir `firebase-config.js`.
*   `blueprint.md`: Este archivo.
