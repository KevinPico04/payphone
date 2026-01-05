# Explicación de Funciones: Request y Response

Este documento describe las funciones implementadas en el backend y frontend para gestionar el flujo de pago con Payphone, específicamente para el request (solicitud de pago) y el response (respuesta de pago).

---

## 1. Request (Solicitud de Pago)

- **Ruta:** `POST /api/pago`
- **¿Qué hace?**
  - Recibe la solicitud del frontend cuando el usuario hace clic en “Pagar Ahora”.
  - Construye un objeto con los datos requeridos por Payphone (monto, moneda, referencia, etc.).
  - Realiza una petición HTTP POST al endpoint oficial de Payphone (`/api/button/Prepare`) usando Axios.
  - Envía el token de autenticación Payphone en los headers.
  - Recibe la respuesta de Payphone (con URLs de pago y paymentId).
  - Devuelve al frontend el objeto de respuesta de Payphone (incluyendo la URL para redirigir al usuario al checkout de Payphone).

- **Fragmento de código:**

```js
app.post('/api/pago', async (req, res) => {
    // ...preparar datos...
    const response = await axios.post(
        'https://pay.payphonetodoesposible.com/api/button/Prepare',
        pago,
        { headers: { Authorization: `Bearer ${PAYPHONE_TOKEN}` } }
    );
    res.json(response.data);
});
```

---

## 2. Response (Respuesta de Pago)

- **Ruta:** `GET /response`
- **¿Qué hace?**
  - Es llamada automáticamente por Payphone cuando el usuario termina el proceso de pago (sea exitoso o no).
  - Recibe los parámetros de la transacción (por ejemplo, paymentId, clientTransactionId) en la URL.
  - Muestra una página de confirmación al usuario, indicando que el pago fue procesado correctamente.
  - (Opcional) Puede mostrar detalles de la transacción o un mensaje visual más atractivo.

- **Fragmento de código:**

```js
app.get('/response', (req, res) => {
    res.send('Pago procesado correctamente');
    // (En la versión mejorada, muestra una página bonita con detalles)
});
```

---

## 3. Frontend: Consumo de las funciones

- **Función crearPago()**
  - Hace un fetch POST a `/api/pago` y, si la respuesta es exitosa, redirige al usuario a la URL de Payphone.
- **Botón "Pagar Ahora"**
  - Llama a `crearPago()` y gestiona la UX (loading, notificaciones, redirección).

---

## Resumen del flujo

1. El usuario hace clic en “Pagar Ahora” en el frontend.
2. El frontend solicita al backend la creación del pago.
3. El backend contacta a Payphone y devuelve la URL de pago.
4. El usuario es redirigido a Payphone para completar el pago.
5. Al finalizar, Payphone redirige al usuario a `/response` para mostrar la confirmación.
