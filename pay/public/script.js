// Elementos del DOM
const btnPago = document.getElementById('btn-pago');
const loading = document.getElementById('loading');
const notification = document.getElementById('notification');

// Función para mostrar notificaciones
function showNotification(message, type = 'success') {
  notification.textContent = message;
  notification.className = `notification ${type}`;
  
  setTimeout(() => {
    notification.classList.add('hidden');
  }, 4000);
}

// Función para mostrar/ocultar loading
function setLoading(isLoading) {
  if (isLoading) {
    loading.classList.remove('hidden');
  } else {
    loading.classList.add('hidden');
  }
}

// Función para crear el pago
async function crearPago() {
  try {
    setLoading(true);
    
    // Simulamos un pequeño delay para que la UX sea más realista
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const res = await fetch('/api/pago', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      const error = await res.json();
      showNotification(`Error: ${error.error}`, 'error');
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error('Error en la solicitud:', error);
    showNotification('Error de conexión. Intenta nuevamente.', 'error');
    return null;
  } finally {
    setLoading(false);
  }
}

// Event Listener para el botón de pago
btnPago.addEventListener('click', async () => {
  try {
    // Agregar efecto visual al hacer clic
    btnPago.style.transform = 'scale(0.98)';
    
    const data = await crearPago();
    
    if (data && data.payWithPayPhone) {
      showNotification('Redirigiendo a Payphone...', 'success');
      // Redirigir a Payphone después de 1 segundo
      setTimeout(() => {
        window.location.href = data.payWithPayPhone;
      }, 1000);
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('Algo salió mal. Intenta nuevamente.', 'error');
  } finally {
    btnPago.style.transform = 'scale(1)';
  }
});

// Agregar evento de clic a los métodos de pago para feedback visual
document.querySelectorAll('.method-icon').forEach(icon => {
  icon.addEventListener('click', function() {
    document.querySelectorAll('.method-icon').forEach(i => i.style.opacity = '0.6');
    this.style.opacity = '1';
    this.style.transform = 'scale(1.3)';
    setTimeout(() => {
      this.style.transform = 'scale(1.2)';
    }, 200);
  });
});

// Animación de entrada suave
window.addEventListener('load', () => {
  const paymentBox = document.querySelector('.payment-box');
  paymentBox.style.animation = 'slideUp 0.6s ease-out';
});
