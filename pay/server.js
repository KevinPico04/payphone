const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// SERVIR FRONTEND
app.use(express.static(path.join(__dirname, 'public')));

// TOKEN PAYPHONE (sandbox) - Actualiza esto con tu token válido
const PAYPHONE_TOKEN = process.env.PAYPHONE_TOKEN || 'czl9333JSdbueeH1XaoOaWQSiDqV5yt8iawRoB6s0RwBHg0qXEMkSAbaOtOE5LnQRSA41l0purxNADPwewl7cAe0aZqh4yXXsVGq-BuAumo1MdfXo0Eav71BkAslpXzrbBsXa235-ZMm_0OejGIgTNEi1LVAlD6Fc55PgS5frUu15mSD8kMPlqU5vWBekGeN9VSGgCBzoelk3RhjyMaBL5X_a7qPVKRoIdQQVbuiThkd9Lht5x6EvARI0KODdLS2p-wDInYTYnsW6tqF3JBsYk7Lwnk_P2stJJG9Ot5FmNg7iPVQ33hfdp-FfLnCQh-x1-Ukfw';

app.post('/api/pago', async (req, res) => {
    try {
        const referenceId = "REF-" + Date.now();
        const clientTransactionId = "TXN-" + Date.now();

        console.log('Iniciando pago...');
        console.log('Token presente:', !!PAYPHONE_TOKEN);

        const pago = {
            amount: 100,                 // centavos = $1.00
            amountWithoutTax: 100,
            tax: 0,
            currency: "USD",
            reference: referenceId,
            clientTransactionId: clientTransactionId,
            responseUrl: "http://localhost:3000/response"
        };

        console.log('Enviando solicitud a Payphone con:', pago);

        const response = await axios.post(
            'https://pay.payphonetodoesposible.com/api/button/Prepare',
            pago,
            {
                headers: {
                    Authorization: `Bearer ${PAYPHONE_TOKEN}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            }
        );

        // Mostrar IDs y número de transacción en consola
        console.log('paymentId (Payphone):', response.data.paymentId);
        console.log('clientTransactionId (local):', pago.clientTransactionId);
        if (response.data.transactionNumber) {
            console.log('transactionNumber (Payphone):', response.data.transactionNumber);
        }
        res.json({
            ...response.data,
            clientTransactionId: pago.clientTransactionId,
            transactionNumber: response.data.transactionNumber || null
        });

    } catch (error) {
        console.error('Error completo:', error.response?.data || error.message);
        console.error('Status:', error.response?.status);
        
        res.status(500).json({
            error: "Error en el pago",
            detalle: error.response?.data?.message || error.message,
            status: error.response?.status,
            mensaje: "Verifica que el token de Payphone sea válido"
        });
    }
});

// URL DE RESPUESTA (OBLIGATORIA)
app.get('/response', (req, res) => {
    // Log de todos los parámetros recibidos
    console.log('Parámetros recibidos en /response:', req.query);
    
    const responseId = req.query.responseId;
    const clientTransactionId = req.query.clientTransactionId;
    const transactionNumber = req.query.id || req.query.transactionNumber || '';
    const paymentId = req.query.paymentId || req.query.paymentID || '';
    
    console.log('Datos extraídos:');
    console.log('  - responseId:', responseId);
    console.log('  - clientTransactionId:', clientTransactionId);
    console.log('  - transactionNumber (id):', transactionNumber);
    console.log('  - paymentId:', paymentId);
    
    const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Pago Exitoso - Payphone</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }

            .container {
                text-align: center;
            }

            .success-box {
                background: white;
                border-radius: 20px;
                padding: 60px 40px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                max-width: 500px;
                animation: slideUp 0.6s ease-out;
            }

            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .success-icon {
                font-size: 100px;
                margin-bottom: 30px;
                animation: bounce 0.6s ease-out;
            }

            @keyframes bounce {
                0% {
                    transform: scale(0) rotate(-45deg);
                }
                50% {
                    transform: scale(1.2);
                }
                100% {
                    transform: scale(1) rotate(0deg);
                }
            }

            .checkmark {
                display: inline-block;
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
                border-radius: 50%;
                position: relative;
                animation: checkBounce 0.6s ease-out;
            }

            @keyframes checkBounce {
                0% {
                    transform: scale(0);
                }
                50% {
                    transform: scale(1.1);
                }
                100% {
                    transform: scale(1);
                }
            }

            .checkmark::after {
                content: '✓';
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 50px;
                color: white;
                font-weight: bold;
            }

            h1 {
                color: #333;
                font-size: 32px;
                margin-bottom: 15px;
                font-weight: 700;
            }

            .subtitle {
                color: #4caf50;
                font-size: 18px;
                margin-bottom: 30px;
                font-weight: 600;
            }

            .details {
                background: #f8f9fa;
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 30px;
                text-align: left;
            }

            .detail-item {
                margin-bottom: 15px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 14px;
            }

            .detail-item:last-child {
                margin-bottom: 0;
            }

            .detail-label {
                color: #666;
                font-weight: 500;
            }

            .detail-value {
                color: #333;
                font-weight: 700;
                font-family: 'Courier New', monospace;
                word-break: break-all;
                max-width: 250px;
                text-align: right;
            }

            .description {
                color: #666;
                font-size: 15px;
                line-height: 1.6;
                margin-bottom: 30px;
            }

            .actions {
                display: flex;
                gap: 12px;
                justify-content: center;
                flex-wrap: wrap;
            }

            .btn {
                padding: 12px 28px;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                text-decoration: none;
                display: inline-block;
            }

            .btn-primary {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
            }

            .btn-primary:hover {
                transform: translateY(-2px);
                box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
            }

            .btn-secondary {
                background: white;
                color: #667eea;
                border: 2px solid #667eea;
            }

            .btn-secondary:hover {
                background: #f0f0f0;
            }

            .footer {
                color: rgba(255, 255, 255, 0.8);
                font-size: 13px;
                margin-top: 30px;
            }

            .confetti {
                position: fixed;
                pointer-events: none;
                width: 10px;
                height: 10px;
                background: #4caf50;
                border-radius: 50%;
            }

            @media (max-width: 480px) {
                .success-box {
                    padding: 40px 25px;
                }

                h1 {
                    font-size: 26px;
                }

                .checkmark {
                    width: 60px;
                    height: 60px;
                }

                .checkmark::after {
                    font-size: 35px;
                }

                .detail-value {
                    max-width: 150px;
                }

                .actions {
                    flex-direction: column;
                }

                .btn {
                    width: 100%;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="success-box">
                <div class="success-icon">
                    <div class="checkmark"></div>
                </div>
                
                <h1>¡Pago Exitoso!</h1>
                <p class="subtitle">Transacción completada correctamente</p>
                
                <p class="description">
                    Tu compra ha sido procesada correctamente. 
                    Gracias por tu compra con Payphone.
                </p>

                <div class="details">
                    <div class="detail-item">
                        <span class="detail-label">Monto pagado:</span>
                        <span class="detail-value">$1.00</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Estado:</span>
                        <span class="detail-value" style="color: #4caf50;">✓ Completado</span>
                    </div>
                    ${transactionNumber ? `
                    <div class="detail-item">
                        <span class="detail-label">N° Transacción Payphone:</span>
                        <span class="detail-value">${transactionNumber}</span>
                    </div>
                    ` : ''}
                    ${paymentId ? `
                    <div class="detail-item">
                        <span class="detail-label">ID Payphone:</span>
                        <span class="detail-value">${paymentId}</span>
                    </div>
                    ` : ''}
                    ${clientTransactionId ? `
                    <div class="detail-item">
                        <span class="detail-label">ID Local:</span>
                        <span class="detail-value">${clientTransactionId}</span>
                    </div>
                    ` : ''}
                </div>

                <div class="actions">
                    <a href="/" class="btn btn-primary">Volver al Inicio</a>
                    <button class="btn btn-secondary" onclick="window.print()">Descargar Recibo</button>
                </div>
            </div>

            <div class="footer">
                <p>© 2025 Payphone. Transacción segura y encriptada.</p>
            </div>
        </div>

        <script>
            // Crear confeti animado
            function createConfetti() {
                for (let i = 0; i < 50; i++) {
                    const confetti = document.createElement('div');
                    confetti.className = 'confetti';
                    confetti.style.left = Math.random() * 100 + '%';
                    confetti.style.top = '-10px';
                    confetti.style.background = ['#4caf50', '#45a049', '#66bb6a', '#81c784'][Math.floor(Math.random() * 4)];
                    confetti.style.animation = \`fall \${2 + Math.random() * 1}s linear forwards\`;
                    document.body.appendChild(confetti);
                    
                    setTimeout(() => confetti.remove(), 3000);
                }
            }

            const style = document.createElement('style');
            style.textContent = \`
                @keyframes fall {
                    to {
                        transform: translateY(100vh) rotate(360deg);
                        opacity: 0;
                    }
                }
            \`;
            document.head.appendChild(style);

            // Ejecutar confeti al cargar
            window.addEventListener('load', createConfetti);
        </script>
    </body>
    </html>
    `;
    
    res.send(html);
});

app.listen(3000, () => {
    console.log('Servidor activo en http://localhost:3000');
});
