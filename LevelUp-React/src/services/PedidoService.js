/**
 * Servicio para manejar todas las operaciones relacionadas con pedidos
 * Incluye creación, actualización, consulta y eliminación de pedidos
 */

const PedidoService = {
  // ==================== CONSTANTES ====================
  
  ESTADOS_PEDIDO: {
    PENDIENTE: 'pendiente',
    PAGADO: 'pagado',
    ENVIADO: 'enviado',
    ENTREGADO: 'entregado',
    CANCELADO: 'cancelado',
    REEMBOLSADO: 'reembolsado'
  },

  METODOS_ENVIO: {
    DOMICILIO: 'domicilio',
    RECOGER_TIENDA: 'recoger_tienda'
  },

  // ==================== MÉTODOS PRINCIPALES ====================

  /**
   * Obtener todos los pedidos del localStorage
   * @returns {Array} Lista de pedidos
   */
  getPedidos: () => {
    try {
      const pedidos = localStorage.getItem('pedidos');
      return pedidos ? JSON.parse(pedidos) : [];
    } catch (error) {
      console.error('Error al obtener pedidos:', error);
      return [];
    }
  },

  /**
   * Crear un nuevo pedido
   * @param {Object} pedidoData - Datos del pedido
   * @param {string} usuarioId - ID del usuario que hace el pedido
   * @returns {Object} Resultado de la operación
   */
  crearPedido: (pedidoData, usuarioId) => {
    try {
      // Validar datos del pedido
      const validacion = PedidoService.validarPedido(pedidoData);
      if (!validacion.isValid) {
        return {
          success: false,
          errors: validacion.errors,
          message: 'Por favor corrige los errores en el formulario'
        };
      }

      const pedidos = PedidoService.getPedidos();
      
      // Generar número de pedido único
      const timestamp = Date.now();
      const numeroPedido = `ORD-${timestamp}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      
      const nuevoPedido = {
        // Información básica
        id: `PED-${timestamp}`,
        numeroPedido,
        usuarioId: usuarioId || 'guest',
        fechaCreacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString(),
        
        // Información del pedido
        items: pedidoData.items || [],
        subtotal: pedidoData.subtotal || (pedidoData.total ? pedidoData.total * 0.84 : 0),
        costoEnvio: pedidoData.costoEnvio || 0,
        impuestos: pedidoData.impuestos || (pedidoData.total ? pedidoData.total * 0.16 : 0),
        total: pedidoData.total || 0,
        moneda: 'MXN',
        
        // Método de envío
        metodoEnvio: pedidoData.metodoEnvio || PedidoService.METODOS_ENVIO.DOMICILIO,
        direccionEnvio: {
          calle: pedidoData.direccion || '',
          numero: pedidoData.numeroCasa || '',
          colonia: pedidoData.colonia || '',
          ciudad: pedidoData.ciudad || '',
          estado: pedidoData.estado || '',
          codigoPostal: pedidoData.codigoPostal || '',
          pais: 'México',
          referencias: pedidoData.referencias || ''
        },
        
        // Información del cliente
        cliente: {
          nombre: pedidoData.nombre || '',
          email: pedidoData.email || '',
          telefono: pedidoData.telefono || '',
          notas: pedidoData.notas || ''
        },
        
        // Estado del pedido
        estado: PedidoService.ESTADOS_PEDIDO.PENDIENTE,
        historialEstados: [
          {
            estado: PedidoService.ESTADOS_PEDIDO.PENDIENTE,
            fecha: new Date().toISOString(),
            descripcion: 'Pedido creado'
          }
        ],
        
        // Método de pago (se establecerá después)
        metodoPago: null,
        pagoId: null,
        fechaPago: null
      };

      // Agregar pedido a la lista
      pedidos.push(nuevoPedido);
      localStorage.setItem('pedidos', JSON.stringify(pedidos));

      // Generar factura automáticamente
      const factura = PedidoService.generarFactura(nuevoPedido.id);

      return {
        success: true,
        pedido: nuevoPedido,
        factura: factura.success ? factura.factura : null,
        message: 'Pedido creado exitosamente',
        numeroPedido: nuevoPedido.numeroPedido
      };
    } catch (error) {
      console.error('Error al crear pedido:', error);
      return {
        success: false,
        message: 'Ocurrió un error al crear el pedido. Por favor intenta nuevamente.'
      };
    }
  },

  /**
   * Obtener pedido por ID
   * @param {string} pedidoId - ID del pedido
   * @returns {Object|null} Pedido encontrado o null
   */
  getPedidoById: (pedidoId) => {
    try {
      const pedidos = PedidoService.getPedidos();
      return pedidos.find(p => p.id === pedidoId || p.numeroPedido === pedidoId);
    } catch (error) {
      console.error('Error al obtener pedido:', error);
      return null;
    }
  },

  /**
   * Obtener pedidos por usuario
   * @param {string} usuarioId - ID del usuario
   * @returns {Array} Lista de pedidos del usuario
   */
  getPedidosByUsuario: (usuarioId) => {
    try {
      const pedidos = PedidoService.getPedidos();
      return pedidos
        .filter(p => p.usuarioId === usuarioId)
        .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
    } catch (error) {
      console.error('Error al obtener pedidos por usuario:', error);
      return [];
    }
  },

  // ==================== ACTUALIZACIONES ====================

  /**
   * Actualizar estado de un pedido
   * @param {string} pedidoId - ID del pedido
   * @param {string} nuevoEstado - Nuevo estado del pedido
   * @param {string} descripcion - Descripción del cambio
   * @returns {Object} Resultado de la operación
   */
  actualizarEstado: (pedidoId, nuevoEstado, descripcion = '') => {
    try {
      const pedidos = PedidoService.getPedidos();
      const pedidoIndex = pedidos.findIndex(p => p.id === pedidoId);
      
      if (pedidoIndex === -1) {
        return {
          success: false,
          message: 'Pedido no encontrado'
        };
      }

      // Validar estado
      if (!Object.values(PedidoService.ESTADOS_PEDIDO).includes(nuevoEstado)) {
        return {
          success: false,
          message: `Estado "${nuevoEstado}" no es válido`
        };
      }

      // Actualizar estado
      pedidos[pedidoIndex].estado = nuevoEstado;
      pedidos[pedidoIndex].fechaActualizacion = new Date().toISOString();
      
      // Agregar al historial
      if (!pedidos[pedidoIndex].historialEstados) {
        pedidos[pedidoIndex].historialEstados = [];
      }
      
      pedidos[pedidoIndex].historialEstados.push({
        estado: nuevoEstado,
        fecha: new Date().toISOString(),
        descripcion: descripcion || `Estado cambiado a: ${nuevoEstado}`
      });

      localStorage.setItem('pedidos', JSON.stringify(pedidos));

      return {
        success: true,
        pedido: pedidos[pedidoIndex],
        message: `Estado actualizado a: ${nuevoEstado}`
      };
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      return {
        success: false,
        message: 'Error al actualizar el estado del pedido'
      };
    }
  },

  /**
   * Actualizar información de un pedido
   * @param {string} pedidoId - ID del pedido
   * @param {Object} datosActualizados - Datos a actualizar
   * @returns {Object} Resultado de la operación
   */
  actualizarPedido: (pedidoId, datosActualizados) => {
    try {
      const pedidos = PedidoService.getPedidos();
      const pedidoIndex = pedidos.findIndex(p => p.id === pedidoId);
      
      if (pedidoIndex === -1) {
        return {
          success: false,
          message: 'Pedido no encontrado'
        };
      }

      // Validar que no se intente actualizar un pedido cancelado o entregado
      const estadosNoEditables = [PedidoService.ESTADOS_PEDIDO.CANCELADO, PedidoService.ESTADOS_PEDIDO.ENTREGADO];
      if (estadosNoEditables.includes(pedidos[pedidoIndex].estado)) {
        return {
          success: false,
          message: `No se puede modificar un pedido con estado "${pedidos[pedidoIndex].estado}"`
        };
      }

      // Actualizar solo los campos permitidos
      const camposPermitidos = [
        'direccionEnvio', 'cliente', 'notas', 'metodoEnvio'
      ];

      Object.keys(datosActualizados).forEach(key => {
        if (camposPermitidos.includes(key)) {
          if (key === 'cliente' || key === 'direccionEnvio') {
            // Actualizar objeto anidado
            pedidos[pedidoIndex][key] = {
              ...pedidos[pedidoIndex][key],
              ...datosActualizados[key]
            };
          } else {
            pedidos[pedidoIndex][key] = datosActualizados[key];
          }
        }
      });

      pedidos[pedidoIndex].fechaActualizacion = new Date().toISOString();
      localStorage.setItem('pedidos', JSON.stringify(pedidos));

      return {
        success: true,
        pedido: pedidos[pedidoIndex],
        message: 'Pedido actualizado exitosamente'
      };
    } catch (error) {
      console.error('Error al actualizar pedido:', error);
      return {
        success: false,
        message: 'Error al actualizar el pedido'
      };
    }
  },

  /**
   * Registrar pago de un pedido
   * @param {string} pedidoId - ID del pedido
   * @param {Object} pagoInfo - Información del pago
   * @returns {Object} Resultado de la operación
   */
  registrarPago: (pedidoId, pagoInfo) => {
    try {
      const pedidos = PedidoService.getPedidos();
      const pedidoIndex = pedidos.findIndex(p => p.id === pedidoId);
      
      if (pedidoIndex === -1) {
        return {
          success: false,
          message: 'Pedido no encontrado'
        };
      }

      // Registrar información de pago
      pedidos[pedidoIndex].metodoPago = pagoInfo.metodo || 'tarjeta';
      pedidos[pedidoIndex].pagoId = pagoInfo.id || `PAY-${Date.now()}`;
      pedidos[pedidoIndex].fechaPago = new Date().toISOString();
      
      // Actualizar estado a "pagado"
      return PedidoService.actualizarEstado(
        pedidoId, 
        PedidoService.ESTADOS_PEDIDO.PAGADO, 
        `Pago registrado con ${pagoInfo.metodo || 'tarjeta'}`
      );
    } catch (error) {
      console.error('Error al registrar pago:', error);
      return {
        success: false,
        message: 'Error al registrar el pago'
      };
    }
  },

  // ==================== ELIMINACIÓN ====================

  /**
   * Eliminar un pedido
   * @param {string} pedidoId - ID del pedido
   * @returns {Object} Resultado de la operación
   */
  eliminarPedido: (pedidoId) => {
    try {
      const pedidos = PedidoService.getPedidos();
      const pedido = pedidos.find(p => p.id === pedidoId);
      
      if (!pedido) {
        return {
          success: false,
          message: 'Pedido no encontrado'
        };
      }

      // Solo permitir eliminar pedidos pendientes
      if (pedido.estado !== PedidoService.ESTADOS_PEDIDO.PENDIENTE) {
        return {
          success: false,
          message: `Solo se pueden eliminar pedidos con estado "${PedidoService.ESTADOS_PEDIDO.PENDIENTE}"`
        };
      }

      const nuevosPedidos = pedidos.filter(p => p.id !== pedidoId);
      localStorage.setItem('pedidos', JSON.stringify(nuevosPedidos));

      return {
        success: true,
        message: 'Pedido eliminado exitosamente'
      };
    } catch (error) {
      console.error('Error al eliminar pedido:', error);
      return {
        success: false,
        message: 'Error al eliminar el pedido'
      };
    }
  },

  /**
   * Cancelar un pedido
   * @param {string} pedidoId - ID del pedido
   * @param {string} motivo - Motivo de la cancelación
   * @returns {Object} Resultado de la operación
   */
  cancelarPedido: (pedidoId, motivo = '') => {
    return PedidoService.actualizarEstado(
      pedidoId, 
      PedidoService.ESTADOS_PEDIDO.CANCELADO, 
      `Pedido cancelado${motivo ? ': ' + motivo : ''}`
    );
  },

  // ==================== FACTURACIÓN ====================

  /**
   * Generar factura para un pedido
   * @param {string} pedidoId - ID del pedido
   * @returns {Object} Resultado con la factura generada
   */
  generarFactura: (pedidoId) => {
    try {
      const pedido = PedidoService.getPedidoById(pedidoId);
      if (!pedido) {
        return {
          success: false,
          message: 'Pedido no encontrado'
        };
      }

      const facturaId = `FAC-${Date.now()}`;
      
      const factura = {
        // Información de la factura
        id: facturaId,
        numeroFactura: facturaId,
        fecha: new Date().toLocaleDateString(),
        hora: new Date().toLocaleTimeString(),
        
        // Información del pedido
        pedidoId: pedido.id,
        numeroPedido: pedido.numeroPedido,
        fechaPedido: new Date(pedido.fechaCreacion).toLocaleDateString(),
        
        // Información del cliente
        cliente: {
          nombre: pedido.cliente.nombre,
          email: pedido.cliente.email,
          telefono: pedido.cliente.telefono,
          direccion: `${pedido.direccionEnvio.calle} ${pedido.direccionEnvio.numero}, ${pedido.direccionEnvio.colonia}`
        },
        
        // Productos/items
        items: pedido.items.map(item => ({
          nombre: item.nombre || item.producto,
          cantidad: item.cantidad || 1,
          precioUnitario: item.precio || 0,
          subtotal: (item.precio || 0) * (item.cantidad || 1)
        })),
        
        // Totales
        subtotal: pedido.subtotal,
        envio: pedido.costoEnvio,
        impuestos: pedido.impuestos,
        total: pedido.total,
        
        // Estado
        estado: pedido.estado === PedidoService.ESTADOS_PEDIDO.PAGADO ? 'pagada' : 'pendiente',
        
        // Información de la empresa
        empresa: {
          nombre: "LevelUp Store",
          rfc: "XXX010101XXX",
          direccion: "Av. Principal 123, CDMX, México",
          telefono: "+52 55 1234 5678",
          email: "facturacion@levelupstore.com"
        }
      };

      // Guardar factura
      const facturas = PedidoService.getFacturas();
      facturas.push(factura);
      localStorage.setItem('facturas', JSON.stringify(facturas));

      return {
        success: true,
        factura,
        message: 'Factura generada exitosamente'
      };
    } catch (error) {
      console.error('Error al generar factura:', error);
      return {
        success: false,
        message: 'Error al generar la factura'
      };
    }
  },

  /**
   * Obtener todas las facturas
   * @returns {Array} Lista de facturas
   */
  getFacturas: () => {
    try {
      const facturas = localStorage.getItem('facturas');
      return facturas ? JSON.parse(facturas) : [];
    } catch (error) {
      console.error('Error al obtener facturas:', error);
      return [];
    }
  },

  /**
   * Obtener factura por pedido
   * @param {string} pedidoId - ID del pedido
   * @returns {Object|null} Factura encontrada o null
   */
  getFacturaByPedido: (pedidoId) => {
    try {
      const facturas = PedidoService.getFacturas();
      return facturas.find(f => f.pedidoId === pedidoId);
    } catch (error) {
      console.error('Error al obtener factura:', error);
      return null;
    }
  },

  // ==================== VALIDACIONES ====================

  /**
   * Validar datos de un pedido antes de crearlo
   * @param {Object} pedidoData - Datos del pedido a validar
   * @returns {Object} Resultado de la validación
   */
  validarPedido: (pedidoData) => {
    const errors = {};

    // Validar items
    if (!pedidoData.items || pedidoData.items.length === 0) {
      errors.items = 'El carrito está vacío';
    }

    // Validar total
    if (!pedidoData.total || pedidoData.total <= 0) {
      errors.total = 'Total inválido';
    }

    // Validar dirección
    if (!pedidoData.direccion || pedidoData.direccion.trim() === '') {
      errors.direccion = 'Dirección requerida';
    }

    // Validar información del cliente
    if (!pedidoData.nombre || pedidoData.nombre.trim() === '') {
      errors.nombre = 'Nombre requerido';
    }

    if (!pedidoData.email || pedidoData.email.trim() === '') {
      errors.email = 'Email requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pedidoData.email)) {
      errors.email = 'Email inválido';
    }

    if (!pedidoData.telefono || pedidoData.telefono.trim() === '') {
      errors.telefono = 'Teléfono requerido';
    }

    // Validar método de envío
    if (!pedidoData.metodoEnvio) {
      errors.metodoEnvio = 'Selecciona un método de envío';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  // ==================== ESTADÍSTICAS ====================

  /**
   * Obtener estadísticas de pedidos
   * @param {string} usuarioId - ID del usuario (opcional)
   * @returns {Object} Estadísticas
   */
  getEstadisticas: (usuarioId = null) => {
    try {
      const pedidos = usuarioId 
        ? PedidoService.getPedidosByUsuario(usuarioId)
        : PedidoService.getPedidos();

      const totalPedidos = pedidos.length;
      const pendientes = pedidos.filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.PENDIENTE).length;
      const pagados = pedidos.filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.PAGADO).length;
      const enviados = pedidos.filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.ENVIADO).length;
      const entregados = pedidos.filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.ENTREGADO).length;
      const cancelados = pedidos.filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.CANCELADO).length;
      const reembolsados = pedidos.filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.REEMBOLSADO).length;

      const ventasTotales = pedidos
        .filter(p => p.estado === PedidoService.ESTADOS_PEDIDO.PAGADO || p.estado === PedidoService.ESTADOS_PEDIDO.ENTREGADO)
        .reduce((sum, p) => sum + (p.total || 0), 0);

      const pedidosRecientes = pedidos
        .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion))
        .slice(0, 5);

      return {
        totalPedidos,
        estados: {
          pendientes,
          pagados,
          enviados,
          entregados,
          cancelados,
          reembolsados
        },
        ventasTotales,
        promedioVenta: pagados > 0 ? (ventasTotales / pagados).toFixed(2) : 0,
        pedidosRecientes,
        porcentajeExito: totalPedidos > 0 ? 
          ((entregados + pagados) / totalPedidos * 100).toFixed(2) : 0
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      return {
        totalPedidos: 0,
        estados: {},
        ventasTotales: 0,
        promedioVenta: 0,
        pedidosRecientes: [],
        porcentajeExito: 0
      };
    }
  },

  /**
   * Obtener resumen de pedido para mostrar en pantalla
   * @param {string} pedidoId - ID del pedido
   * @returns {Object} Resumen del pedido
   */
  getResumenPedido: (pedidoId) => {
    try {
      const pedido = PedidoService.getPedidoById(pedidoId);
      if (!pedido) {
        return null;
      }

      const factura = PedidoService.getFacturaByPedido(pedidoId);
      
      return {
        id: pedido.id,
        numeroPedido: pedido.numeroPedido,
        fecha: new Date(pedido.fechaCreacion).toLocaleDateString(),
        estado: pedido.estado,
        total: pedido.total,
        items: pedido.items.map(item => ({
          nombre: item.nombre,
          cantidad: item.cantidad,
          precio: item.precio,
          subtotal: item.precio * item.cantidad
        })),
        cliente: pedido.cliente,
        direccion: pedido.direccionEnvio,
        metodoEnvio: pedido.metodoEnvio,
        metodoPago: pedido.metodoPago,
        factura: factura ? factura.numeroFactura : null,
        historial: pedido.historialEstados || []
      };
    } catch (error) {
      console.error('Error al obtener resumen:', error);
      return null;
    }
  },

  // ==================== UTILIDADES ====================

  /**
   * Formatear fecha para mostrar
   * @param {string} fechaISO - Fecha en formato ISO
   * @returns {string} Fecha formateada
   */
  formatearFecha: (fechaISO) => {
    try {
      const fecha = new Date(fechaISO);
      return fecha.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return fechaISO;
    }
  },

  /**
   * Calcular totales de un carrito
   * @param {Array} items - Items del carrito
   * @returns {Object} Totales calculados
   */
  calcularTotales: (items) => {
    if (!items || items.length === 0) {
      return {
        subtotal: '0.00',
        envio: '0.00',
        impuestos: '0.00',
        total: '0.00'
      };
    }
    
    const subtotal = items.reduce((sum, item) => 
      sum + (item.precio || 0) * (item.cantidad || 1), 0);
    
    const envio = subtotal > 500 ? 0 : 50; // Envío gratis sobre $500
    const impuestos = subtotal * 0.16;
    const total = subtotal + envio + impuestos;

    return {
      subtotal: subtotal.toFixed(2),
      envio: envio.toFixed(2),
      impuestos: impuestos.toFixed(2),
      total: total.toFixed(2)
    };
  },

  /**
   * Limpiar datos antiguos (mantenimiento)
   * @param {number} dias - Eliminar pedidos más antiguos que X días
   */
  limpiarPedidosAntiguos: (dias = 30) => {
    try {
      const pedidos = PedidoService.getPedidos();
      const fechaLimite = new Date();
      fechaLimite.setDate(fechaLimite.getDate() - dias);

      const pedidosActualizados = pedidos.filter(pedido => {
        const fechaPedido = new Date(pedido.fechaCreacion);
        // Mantener solo pedidos recientes o con estado activo
        return fechaPedido > fechaLimite || 
               !['cancelado', 'entregado', 'reembolsado'].includes(pedido.estado);
      });

      localStorage.setItem('pedidos', JSON.stringify(pedidosActualizados));
      
      return {
        success: true,
        eliminados: pedidos.length - pedidosActualizados.length,
        message: `Se eliminaron ${pedidos.length - pedidosActualizados.length} pedidos antiguos`
      };
    } catch (error) {
      console.error('Error al limpiar pedidos:', error);
      return {
        success: false,
        message: 'Error al limpiar pedidos antiguos'
      };
    }
  },

  // ==================== MÉTODOS ADICIONALES ====================

  /**
   * Verificar si un usuario puede modificar un pedido
   * @param {string} pedidoId - ID del pedido
   * @param {string} usuarioId - ID del usuario
   * @returns {boolean} True si puede modificar
   */
  puedeModificarPedido: (pedidoId, usuarioId) => {
    const pedido = PedidoService.getPedidoById(pedidoId);
    if (!pedido) return false;
    
    // Solo el dueño del pedido puede modificarlo
    if (pedido.usuarioId !== usuarioId && usuarioId !== 'admin') {
      return false;
    }
    
    // Solo pedidos pendientes se pueden modificar
    const estadosModificables = [PedidoService.ESTADOS_PEDIDO.PENDIENTE];
    return estadosModificables.includes(pedido.estado);
  },

  /**
   * Obtener pedidos por estado
   * @param {string} estado - Estado del pedido
   * @returns {Array} Lista de pedidos con ese estado
   */
  getPedidosByEstado: (estado) => {
    try {
      const pedidos = PedidoService.getPedidos();
      return pedidos.filter(p => p.estado === estado);
    } catch (error) {
      console.error('Error al obtener pedidos por estado:', error);
      return [];
    }
  },

  /**
   * Obtener pedidos por rango de fechas
   * @param {Date} fechaInicio - Fecha de inicio
   * @param {Date} fechaFin - Fecha de fin
   * @returns {Array} Lista de pedidos en el rango
   */
  getPedidosPorFecha: (fechaInicio, fechaFin) => {
    try {
      const pedidos = PedidoService.getPedidos();
      return pedidos.filter(pedido => {
        const fechaPedido = new Date(pedido.fechaCreacion);
        return fechaPedido >= fechaInicio && fechaPedido <= fechaFin;
      });
    } catch (error) {
      console.error('Error al obtener pedidos por fecha:', error);
      return [];
    }
  },

  /**
   * Exportar pedidos a CSV
   * @param {Array} pedidos - Lista de pedidos a exportar
   * @returns {string} Datos en formato CSV
   */
  exportarACSV: (pedidos = null) => {
    try {
      const data = pedidos || PedidoService.getPedidos();
      
      if (data.length === 0) {
        return '';
      }

      const headers = ['ID', 'Número Pedido', 'Fecha', 'Cliente', 'Total', 'Estado', 'Método Pago'];
      
      const rows = data.map(pedido => [
        pedido.id,
        pedido.numeroPedido,
        pedido.fechaCreacion,
        pedido.cliente.nombre,
        pedido.total,
        pedido.estado,
        pedido.metodoPago || 'N/A'
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      return csvContent;
    } catch (error) {
      console.error('Error al exportar a CSV:', error);
      return '';
    }
  }
};

// ✅ EXPORTACIÓN - ESTA ES LA PARTE QUE FALTABA AGREGAR
export default PedidoService;