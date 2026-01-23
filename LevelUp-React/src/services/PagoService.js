/**
 * Servicio para manejar todas las operaciones relacionadas con pagos
 * Incluye procesamiento de diferentes métodos de pago, validaciones y gestión de transacciones
 */

const PagoService = {
  // ==================== CONSTANTES ====================
  
  ESTADOS_PAGO: {
    PENDIENTE: 'pendiente',
    PENDIENTE_VERIFICACION: 'pendiente_verificacion',
    COMPLETADO: 'completado',
    REEMBOLSADO: 'reembolsado',
    CANCELADO: 'cancelado',
    RECHAZADO: 'rechazado'
  },

  METODOS_PAGO: {
    TARJETA: 'tarjeta',
    PAYPAL: 'paypal',
    EFECTIVO: 'efectivo',
    TRANSFERENCIA: 'transferencia'
  },

  CODIGOS_RESPUESTA: {
    APROBADO: '00',
    PENDIENTE: '01',
    EN_VERIFICACION: '02',
    FONDOS_INSUFICIENTES: '51',
    TARJETA_VENCIDA: '54',
    LIMITE_EXCEDIDO: '61',
    ERROR_SISTEMA: '96'
  },

  // ==================== MÉTODOS PRINCIPALES ====================

  /**
   * Obtener todos los pagos del localStorage
   * @returns {Array} Lista de pagos
   */
  getPagos: () => {
    try {
      const pagos = localStorage.getItem('pagos');
      return pagos ? JSON.parse(pagos) : [];
    } catch (error) {
      console.error('Error al obtener pagos:', error);
      return [];
    }
  },

  /**
   * Guardar pagos en localStorage
   * @param {Array} pagos - Lista de pagos
   * @returns {boolean} True si se guardó correctamente
   */
  guardarPagos: (pagos) => {
    try {
      localStorage.setItem('pagos', JSON.stringify(pagos));
      return true;
    } catch (error) {
      console.error('Error al guardar pagos:', error);
      return false;
    }
  },

  /**
   * Procesar pago con tarjeta de crédito/débito
   * @param {Object} tarjetaData - Datos de la tarjeta
   * @param {number} monto - Monto a cobrar
   * @param {string} pedidoId - ID del pedido asociado
   * @param {string} usuarioId - ID del usuario (opcional)
   * @returns {Object} Resultado del procesamiento
   */
  procesarPagoTarjeta: (tarjetaData, monto, pedidoId, usuarioId = null) => {
    try {
      // Validar datos de la tarjeta
      const validacion = PagoService.validarTarjeta(tarjetaData);
      if (!validacion.isValid) {
        return {
          success: false,
          errors: validacion.errors,
          message: 'Error en los datos de la tarjeta'
        };
      }

      // Validar monto
      if (!monto || monto <= 0) {
        return {
          success: false,
          message: 'Monto inválido'
        };
      }

      // Simular autorización bancaria
      const autorizacion = PagoService.simularAutorizacionBancaria(tarjetaData, monto);
      
      if (!autorizacion.success) {
        return {
          success: false,
          message: autorizacion.message,
          codigoError: autorizacion.codigo
        };
      }

      // Generar ID de transacción
      const timestamp = Date.now();
      const transaccionId = `TXN-${timestamp}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      const referenciaPago = `PAY-${timestamp}`;

      // Crear objeto de pago
      const pago = {
        // Información básica
        id: transaccionId,
        referencia: referenciaPago,
        pedidoId,
        usuarioId: usuarioId || null,
        fecha: new Date().toISOString(),
        fechaProcesamiento: new Date().toISOString(),
        
        // Información financiera
        monto: parseFloat(monto.toFixed(2)),
        moneda: 'MXN',
        tipoCambio: 1,
        montoOriginal: parseFloat(monto.toFixed(2)),
        
        // Método de pago
        metodo: PagoService.METODOS_PAGO.TARJETA,
        tipoTarjeta: PagoService.detectarTipoTarjeta(tarjetaData.numero),
        
        // Datos seguros de la tarjeta (solo guardamos datos seguros)
        datosTarjeta: {
          ultimosDigitos: tarjetaData.numero.replace(/\s/g, '').slice(-4),
          marca: PagoService.detectarMarcaTarjeta(tarjetaData.numero),
          tipo: tarjetaData.tipo || 'credito', // crédito o débito
          nombreTitular: tarjetaData.nombre,
          banco: PagoService.detectarBanco(tarjetaData.numero),
          expiracion: tarjetaData.vencimiento
        },
        
        // Resultado de la transacción
        estado: PagoService.ESTADOS_PAGO.COMPLETADO,
        autorizacion: autorizacion.codigoAutorizacion,
        respuestaBanco: autorizacion.respuesta,
        
        // Información adicional
        codigoRespuesta: PagoService.CODIGOS_RESPUESTA.APROBADO,
        mensajeRespuesta: 'Transacción aprobada',
        codigoComercio: 'LEVELUP001',
        
        // Metadata
        ipTransaccion: '192.168.1.1', // En producción esto vendría del servidor
        dispositivo: 'web',
        navegador: navigator.userAgent.substring(0, 100),
        
        // Historial
        historial: [{
          fecha: new Date().toISOString(),
          accion: 'pago_creado',
          descripcion: 'Pago con tarjeta creado'
        }]
      };

      // Guardar pago
      const pagos = PagoService.getPagos();
      pagos.push(pago);
      PagoService.guardarPagos(pagos);

      // Generar recibo
      const recibo = PagoService.generarRecibo(pago.id);

      return {
        success: true,
        pago,
        recibo: recibo.success ? recibo.recibo : null,
        message: 'Pago con tarjeta procesado exitosamente',
        transaccionId: pago.id,
        referencia: pago.referencia
      };
    } catch (error) {
      console.error('Error al procesar pago con tarjeta:', error);
      return {
        success: false,
        message: 'Error al procesar el pago. Por favor intenta nuevamente.'
      };
    }
  },

  /**
   * Procesar pago con PayPal
   * @param {Object} paypalData - Datos de PayPal
   * @param {number} monto - Monto a cobrar
   * @param {string} pedidoId - ID del pedido asociado
   * @param {string} usuarioId - ID del usuario (opcional)
   * @returns {Object} Resultado del procesamiento
   */
  procesarPagoPayPal: (paypalData, monto, pedidoId, usuarioId = null) => {
    try {
      // Validar datos de PayPal
      const validacion = PagoService.validarPayPal(paypalData);
      if (!validacion.isValid) {
        return {
          success: false,
          errors: validacion.errors,
          message: 'Error en los datos de PayPal'
        };
      }

      // Simular proceso de PayPal
      const resultadoPayPal = PagoService.simularProcesoPayPal(paypalData, monto);
      
      if (!resultadoPayPal.success) {
        return {
          success: false,
          message: resultadoPayPal.message,
          codigoError: resultadoPayPal.codigo
        };
      }

      const timestamp = Date.now();
      const transaccionId = `PP-${timestamp}`;
      const referenciaPago = `PAYPAL-${timestamp}`;

      const pago = {
        // Información básica
        id: transaccionId,
        referencia: referenciaPago,
        pedidoId,
        usuarioId: usuarioId || null,
        fecha: new Date().toISOString(),
        fechaProcesamiento: new Date().toISOString(),
        
        // Información financiera
        monto: parseFloat(monto.toFixed(2)),
        moneda: 'MXN',
        tipoCambio: 1,
        montoOriginal: parseFloat(monto.toFixed(2)),
        
        // Método de pago
        metodo: PagoService.METODOS_PAGO.PAYPAL,
        
        // Datos de PayPal
        datosPayPal: {
          email: paypalData.email,
          transaccionPayPal: resultadoPayPal.transaccionId,
          payerId: resultadoPayPal.payerId,
          estadoPayPal: resultadoPayPal.estado
        },
        
        // Resultado de la transacción
        estado: PagoService.ESTADOS_PAGO.COMPLETADO,
        autorizacion: resultadoPayPal.autorizacion,
        respuestaGateway: resultadoPayPal.respuesta,
        
        // Información adicional
        codigoRespuesta: PagoService.CODIGOS_RESPUESTA.APROBADO,
        mensajeRespuesta: 'Pago con PayPal aprobado',
        codigoComercio: 'LEVELUP001',
        
        // Historial
        historial: [{
          fecha: new Date().toISOString(),
          accion: 'pago_creado',
          descripcion: 'Pago con PayPal creado'
        }]
      };

      // Guardar pago
      const pagos = PagoService.getPagos();
      pagos.push(pago);
      PagoService.guardarPagos(pagos);

      return {
        success: true,
        pago,
        message: 'Pago con PayPal procesado exitosamente',
        transaccionId: pago.id
      };
    } catch (error) {
      console.error('Error al procesar pago con PayPal:', error);
      return {
        success: false,
        message: 'Error al procesar el pago con PayPal'
      };
    }
  },

  /**
   * Registrar pago en efectivo
   * @param {Object} efectivoData - Datos del pago en efectivo
   * @param {number} monto - Monto a cobrar
   * @param {string} pedidoId - ID del pedido asociado
   * @param {string} usuarioId - ID del usuario (opcional)
   * @returns {Object} Resultado del registro
   */
  registrarPagoEfectivo: (efectivoData, monto, pedidoId, usuarioId = null) => {
    try {
      // Validar datos del pago en efectivo
      const validacion = PagoService.validarEfectivo(efectivoData, monto);
      if (!validacion.isValid) {
        return {
          success: false,
          errors: validacion.errors,
          message: 'Error en los datos del pago en efectivo'
        };
      }

      const timestamp = Date.now();
      const transaccionId = `EF-${timestamp}`;
      const referenciaPago = `EFECTIVO-${timestamp}`;
      const montoRecibido = parseFloat(efectivoData.montoRecibido || monto);
      const cambio = montoRecibido - monto;

      const pago = {
        // Información básica
        id: transaccionId,
        referencia: referenciaPago,
        pedidoId,
        usuarioId: usuarioId || null,
        fecha: new Date().toISOString(),
        fechaRegistro: new Date().toISOString(),
        
        // Información financiera
        monto: parseFloat(monto.toFixed(2)),
        moneda: 'MXN',
        montoRecibido: parseFloat(montoRecibido.toFixed(2)),
        cambio: parseFloat(cambio.toFixed(2)),
        
        // Método de pago
        metodo: PagoService.METODOS_PAGO.EFECTIVO,
        
        // Datos del pago en efectivo
        datosEfectivo: {
          montoRecibido: parseFloat(montoRecibido.toFixed(2)),
          cambioPara: parseFloat(cambio.toFixed(2)),
          recibidoPor: efectivoData.recibidoPor || 'Sistema',
          puntoEntrega: efectivoData.puntoEntrega || 'Tienda física',
          notas: efectivoData.notas || ''
        },
        
        // Resultado de la transacción
        estado: PagoService.ESTADOS_PAGO.PENDIENTE,
        requiereConfirmacion: true,
        
        // Información adicional
        codigoRespuesta: PagoService.CODIGOS_RESPUESTA.PENDIENTE,
        mensajeRespuesta: 'Pago en efectivo registrado, pendiente de confirmación',
        
        // Historial
        historial: [{
          fecha: new Date().toISOString(),
          accion: 'pago_registrado',
          descripcion: 'Pago en efectivo registrado'
        }]
      };

      // Guardar pago
      const pagos = PagoService.getPagos();
      pagos.push(pago);
      PagoService.guardarPagos(pagos);

      // Generar comprobante de pago en efectivo
      const comprobante = PagoService.generarComprobanteEfectivo(pago.id);

      return {
        success: true,
        pago,
        comprobante: comprobante.success ? comprobante.comprobante : null,
        message: 'Pago en efectivo registrado exitosamente',
        transaccionId: pago.id,
        referencia: pago.referencia
      };
    } catch (error) {
      console.error('Error al registrar pago en efectivo:', error);
      return {
        success: false,
        message: 'Error al registrar el pago en efectivo'
      };
    }
  },

  /**
   * Procesar pago con transferencia bancaria
   * @param {Object} transferenciaData - Datos de la transferencia
   * @param {number} monto - Monto a cobrar
   * @param {string} pedidoId - ID del pedido asociado
   * @param {string} usuarioId - ID del usuario (opcional)
   * @returns {Object} Resultado del procesamiento
   */
  procesarPagoTransferencia: (transferenciaData, monto, pedidoId, usuarioId = null) => {
    try {
      // Validar datos de transferencia
      const validacion = PagoService.validarTransferencia(transferenciaData);
      if (!validacion.isValid) {
        return {
          success: false,
          errors: validacion.errors,
          message: 'Error en los datos de la transferencia'
        };
      }

      const timestamp = Date.now();
      const transaccionId = `TRF-${timestamp}`;
      const referenciaPago = `TRANSFER-${timestamp}`;

      const pago = {
        // Información básica
        id: transaccionId,
        referencia: referenciaPago,
        pedidoId,
        usuarioId: usuarioId || null,
        fecha: new Date().toISOString(),
        fechaRegistro: new Date().toISOString(),
        
        // Información financiera
        monto: parseFloat(monto.toFixed(2)),
        moneda: 'MXN',
        
        // Método de pago
        metodo: PagoService.METODOS_PAGO.TRANSFERENCIA,
        
        // Datos de la transferencia
        datosTransferencia: {
          bancoEmisor: transferenciaData.bancoEmisor,
          bancoReceptor: transferenciaData.bancoReceptor || 'BBVA',
          cuentaEmisor: transferenciaData.cuentaEmisor,
          referenciaTransferencia: transferenciaData.referencia,
          fechaTransferencia: transferenciaData.fechaTransferencia || new Date().toISOString(),
          nombreOrdenante: transferenciaData.nombreOrdenante,
          comprobanteUrl: transferenciaData.comprobanteUrl || ''
        },
        
        // Resultado de la transacción
        estado: PagoService.ESTADOS_PAGO.PENDIENTE_VERIFICACION,
        requiereVerificacion: true,
        
        // Información adicional
        codigoRespuesta: PagoService.CODIGOS_RESPUESTA.EN_VERIFICACION,
        mensajeRespuesta: 'Transferencia registrada, pendiente de verificación',
        
        // Historial
        historial: [{
          fecha: new Date().toISOString(),
          accion: 'transferencia_registrada',
          descripcion: 'Transferencia bancaria registrada'
        }]
      };

      // Guardar pago
      const pagos = PagoService.getPagos();
      pagos.push(pago);
      PagoService.guardarPagos(pagos);

      return {
        success: true,
        pago,
        message: 'Transferencia registrada exitosamente',
        transaccionId: pago.id
      };
    } catch (error) {
      console.error('Error al procesar transferencia:', error);
      return {
        success: false,
        message: 'Error al registrar la transferencia'
      };
    }
  },

  /**
   * Método genérico para procesar pagos
   * @param {string} metodo - Método de pago
   * @param {Object} datos - Datos del pago
   * @param {number} monto - Monto
   * @param {string} pedidoId - ID del pedido
   * @param {string} usuarioId - ID del usuario
   * @returns {Object} Resultado del pago
   */
  procesarPago: (metodo, datos, monto, pedidoId, usuarioId = null) => {
    switch (metodo) {
      case PagoService.METODOS_PAGO.TARJETA:
        return PagoService.procesarPagoTarjeta(datos, monto, pedidoId, usuarioId);
      case PagoService.METODOS_PAGO.PAYPAL:
        return PagoService.procesarPagoPayPal(datos, monto, pedidoId, usuarioId);
      case PagoService.METODOS_PAGO.EFECTIVO:
        return PagoService.registrarPagoEfectivo(datos, monto, pedidoId, usuarioId);
      case PagoService.METODOS_PAGO.TRANSFERENCIA:
        return PagoService.procesarPagoTransferencia(datos, monto, pedidoId, usuarioId);
      default:
        return {
          success: false,
          message: `Método de pago '${metodo}' no soportado`
        };
    }
  },

  // ==================== CONSULTAS ====================

  /**
   * Obtener pago por ID
   * @param {string} pagoId - ID del pago
   * @returns {Object|null} Pago encontrado o null
   */
  getPagoById: (pagoId) => {
    try {
      const pagos = PagoService.getPagos();
      return pagos.find(p => p.id === pagoId || p.referencia === pagoId);
    } catch (error) {
      console.error('Error al obtener pago:', error);
      return null;
    }
  },

  /**
   * Obtener pagos por pedido
   * @param {string} pedidoId - ID del pedido
   * @returns {Array} Lista de pagos del pedido
   */
  getPagosByPedido: (pedidoId) => {
    try {
      const pagos = PagoService.getPagos();
      return pagos.filter(p => p.pedidoId === pedidoId);
    } catch (error) {
      console.error('Error al obtener pagos por pedido:', error);
      return [];
    }
  },

  /**
   * Obtener pagos por usuario
   * @param {string} usuarioId - ID del usuario
   * @returns {Array} Lista de pagos del usuario
   */
  getPagosByUsuario: (usuarioId) => {
    try {
      const pagos = PagoService.getPagos();
      return pagos.filter(p => p.usuarioId === usuarioId);
    } catch (error) {
      console.error('Error al obtener pagos por usuario:', error);
      return [];
    }
  },

  /**
   * Obtener pagos por estado
   * @param {string} estado - Estado del pago
   * @returns {Array} Lista de pagos con ese estado
   */
  getPagosByEstado: (estado) => {
    try {
      const pagos = PagoService.getPagos();
      return pagos.filter(p => p.estado === estado);
    } catch (error) {
      console.error('Error al obtener pagos por estado:', error);
      return [];
    }
  },

  /**
   * Obtener pagos por método
   * @param {string} metodo - Método de pago
   * @returns {Array} Lista de pagos con ese método
   */
  getPagosByMetodo: (metodo) => {
    try {
      const pagos = PagoService.getPagos();
      return pagos.filter(p => p.metodo === metodo);
    } catch (error) {
      console.error('Error al obtener pagos por método:', error);
      return [];
    }
  },

  /**
   * Obtener pagos por rango de fechas
   * @param {Date} fechaInicio - Fecha de inicio
   * @param {Date} fechaFin - Fecha de fin
   * @returns {Array} Lista de pagos en el rango
   */
  getPagosPorFecha: (fechaInicio, fechaFin) => {
    try {
      const pagos = PagoService.getPagos();
      return pagos.filter(p => {
        const fechaPago = new Date(p.fecha);
        return fechaPago >= fechaInicio && fechaPago <= fechaFin;
      });
    } catch (error) {
      console.error('Error al obtener pagos por fecha:', error);
      return [];
    }
  },

  // ==================== ACTUALIZACIONES ====================

  /**
   * Actualizar estado de un pago
   * @param {string} pagoId - ID del pago
   * @param {string} nuevoEstado - Nuevo estado del pago
   * @param {string} motivo - Motivo del cambio
   * @param {string} usuario - Usuario que realiza el cambio
   * @returns {Object} Resultado de la operación
   */
  actualizarEstadoPago: (pagoId, nuevoEstado, motivo = '', usuario = 'sistema') => {
    try {
      const pagos = PagoService.getPagos();
      const pagoIndex = pagos.findIndex(p => p.id === pagoId);
      
      if (pagoIndex === -1) {
        return {
          success: false,
          message: 'Pago no encontrado'
        };
      }

      // Validar transición de estado
      const transicionValida = PagoService.validarTransicionEstado(
        pagos[pagoIndex].estado, 
        nuevoEstado
      );
      
      if (!transicionValida) {
        return {
          success: false,
          message: `Transición de estado no permitida: ${pagos[pagoIndex].estado} -> ${nuevoEstado}`
        };
      }

      // Actualizar estado
      const estadoAnterior = pagos[pagoIndex].estado;
      pagos[pagoIndex].estado = nuevoEstado;
      pagos[pagoIndex].fechaActualizacion = new Date().toISOString();
      
      // Registrar en historial
      if (!pagos[pagoIndex].historial) {
        pagos[pagoIndex].historial = [];
      }
      
      pagos[pagoIndex].historial.push({
        fecha: new Date().toISOString(),
        accion: 'estado_actualizado',
        descripcion: `Estado cambiado de ${estadoAnterior} a ${nuevoEstado}`,
        motivo: motivo || 'Actualización de estado',
        usuario: usuario
      });

      PagoService.guardarPagos(pagos);

      return {
        success: true,
        pago: pagos[pagoIndex],
        message: `Estado actualizado a: ${nuevoEstado}`
      };
    } catch (error) {
      console.error('Error al actualizar estado de pago:', error);
      return {
        success: false,
        message: 'Error al actualizar el estado del pago'
      };
    }
  },

  /**
   * Confirmar pago en efectivo
   * @param {string} pagoId - ID del pago
   * @param {Object} datosConfirmacion - Datos de confirmación
   * @returns {Object} Resultado de la confirmación
   */
  confirmarPagoEfectivo: (pagoId, datosConfirmacion) => {
    try {
      const pago = PagoService.getPagoById(pagoId);
      
      if (!pago || pago.metodo !== PagoService.METODOS_PAGO.EFECTIVO) {
        return {
          success: false,
          message: 'Pago en efectivo no encontrado'
        };
      }

      if (pago.estado !== PagoService.ESTADOS_PAGO.PENDIENTE) {
        return {
          success: false,
          message: 'El pago ya ha sido procesado'
        };
      }

      // Actualizar datos de confirmación
      const actualizacion = {
        datosConfirmacion: {
          confirmadoPor: datosConfirmacion.confirmadoPor || 'Administrador',
          fechaConfirmacion: new Date().toISOString(),
          metodoConfirmacion: datosConfirmacion.metodo || 'presencial',
          comprobante: datosConfirmacion.comprobante || '',
          observaciones: datosConfirmacion.observaciones || ''
        }
      };

      // Actualizar estado a completado
      const resultado = PagoService.actualizarEstadoPago(
        pagoId, 
        PagoService.ESTADOS_PAGO.COMPLETADO, 
        'Pago en efectivo confirmado',
        datosConfirmacion.confirmadoPor || 'Administrador'
      );

      if (resultado.success) {
        // Actualizar datos adicionales
        const pagos = PagoService.getPagos();
        const pagoIndex = pagos.findIndex(p => p.id === pagoId);
        
        if (pagoIndex !== -1) {
          pagos[pagoIndex] = {
            ...pagos[pagoIndex],
            ...actualizacion,
            fechaConfirmacion: new Date().toISOString()
          };
          
          PagoService.guardarPagos(pagos);
        }
      }

      return resultado;
    } catch (error) {
      console.error('Error al confirmar pago en efectivo:', error);
      return {
        success: false,
        message: 'Error al confirmar el pago en efectivo'
      };
    }
  },

  /**
   * Verificar transferencia bancaria
   * @param {string} pagoId - ID del pago
   * @param {Object} datosVerificacion - Datos de verificación
   * @returns {Object} Resultado de la verificación
   */
  verificarTransferencia: (pagoId, datosVerificacion) => {
    try {
      const pago = PagoService.getPagoById(pagoId);
      
      if (!pago || pago.metodo !== PagoService.METODOS_PAGO.TRANSFERENCIA) {
        return {
          success: false,
          message: 'Transferencia no encontrada'
        };
      }

      if (pago.estado !== PagoService.ESTADOS_PAGO.PENDIENTE_VERIFICACION) {
        return {
          success: false,
          message: 'La transferencia ya ha sido procesada'
        };
      }

      // Simular verificación bancaria
      const verificacionExitosa = Math.random() > 0.1; // 90% de éxito

      if (!verificacionExitosa) {
        const resultado = PagoService.actualizarEstadoPago(
          pagoId, 
          PagoService.ESTADOS_PAGO.RECHAZADO, 
          'Transferencia no verificada',
          datosVerificacion.verificadaPor || 'Sistema'
        );
        
        resultado.message = 'Transferencia no verificada. Fondos no recibidos.';
        return resultado;
      }

      // Actualizar con datos de verificación
      const actualizacion = {
        datosVerificacion: {
          verificadaPor: datosVerificacion.verificadaPor || 'Sistema bancario',
          fechaVerificacion: new Date().toISOString(),
          referenciaBanco: datosVerificacion.referenciaBanco || `BANCO-${Date.now()}`,
          montoVerificado: datosVerificacion.montoVerificado || pago.monto,
          observaciones: datosVerificacion.observaciones || ''
        }
      };

      // Actualizar estado a completado
      const resultado = PagoService.actualizarEstadoPago(
        pagoId, 
        PagoService.ESTADOS_PAGO.COMPLETADO, 
        'Transferencia verificada y aprobada',
        datosVerificacion.verificadaPor || 'Sistema'
      );

      if (resultado.success) {
        // Actualizar datos adicionales
        const pagos = PagoService.getPagos();
        const pagoIndex = pagos.findIndex(p => p.id === pagoId);
        
        if (pagoIndex !== -1) {
          pagos[pagoIndex] = {
            ...pagos[pagoIndex],
            ...actualizacion,
            fechaVerificacion: new Date().toISOString()
          };
          
          PagoService.guardarPagos(pagos);
        }
      }

      return resultado;
    } catch (error) {
      console.error('Error al verificar transferencia:', error);
      return {
        success: false,
        message: 'Error al verificar la transferencia'
      };
    }
  },

  /**
   * Reembolsar un pago
   * @param {string} pagoId - ID del pago
   * @param {Object} datosReembolso - Datos del reembolso
   * @returns {Object} Resultado del reembolso
   */
  reembolsarPago: (pagoId, datosReembolso) => {
    try {
      const pago = PagoService.getPagoById(pagoId);
      
      if (!pago) {
        return {
          success: false,
          message: 'Pago no encontrado'
        };
      }

      if (pago.estado !== PagoService.ESTADOS_PAGO.COMPLETADO) {
        return {
          success: false,
          message: 'Solo se pueden reembolsar pagos completados'
        };
      }

      // Validar monto de reembolso
      const montoReembolso = datosReembolso.monto || pago.monto;
      if (montoReembolso > pago.monto) {
        return {
          success: false,
          message: 'El monto de reembolso no puede ser mayor al monto original'
        };
      }

      // Simular proceso de reembolso según el método
      let reembolsoSimulado;
      switch (pago.metodo) {
        case PagoService.METODOS_PAGO.TARJETA:
          reembolsoSimulado = PagoService.simularReembolsoTarjeta(pago, montoReembolso);
          break;
        case PagoService.METODOS_PAGO.PAYPAL:
          reembolsoSimulado = PagoService.simularReembolsoPayPal(pago, montoReembolso);
          break;
        case PagoService.METODOS_PAGO.EFECTIVO:
          reembolsoSimulado = PagoService.simularReembolsoEfectivo(pago, montoReembolso);
          break;
        default:
          reembolsoSimulado = { success: true };
      }

      if (!reembolsoSimulado.success) {
        return {
          success: false,
          message: reembolsoSimulado.message || 'Error al procesar el reembolso'
        };
      }

      const referenciaReembolso = `REF-${Date.now()}`;

      // Crear registro de reembolso
      const reembolso = {
        id: referenciaReembolso,
        pagoId,
        fecha: new Date().toISOString(),
        monto: parseFloat(montoReembolso.toFixed(2)),
        moneda: pago.moneda,
        motivo: datosReembolso.motivo || 'Reembolso solicitado por cliente',
        estado: 'completado',
        metodoReembolso: pago.metodo,
        datosReembolso: {
          ...datosReembolso,
          referenciaOriginal: pago.referencia
        }
      };

      // Guardar reembolso
      const reembolsos = PagoService.getReembolsos();
      reembolsos.push(reembolso);
      localStorage.setItem('reembolsos', JSON.stringify(reembolsos));

      // Actualizar estado del pago original
      const resultado = PagoService.actualizarEstadoPago(
        pagoId, 
        PagoService.ESTADOS_PAGO.REEMBOLSADO, 
        `Reembolsado: ${datosReembolso.motivo || 'Sin motivo especificado'}`,
        datosReembolso.realizadoPor || 'Sistema'
      );

      if (resultado.success) {
        resultado.reembolso = reembolso;
        resultado.referenciaReembolso = referenciaReembolso;
      }

      return resultado;
    } catch (error) {
      console.error('Error al reembolsar pago:', error);
      return {
        success: false,
        message: 'Error al procesar el reembolso'
      };
    }
  },

  // ==================== GENERACIÓN DE DOCUMENTOS ====================

  /**
   * Generar recibo de pago
   * @param {string} pagoId - ID del pago
   * @returns {Object} Recibo generado
   */
  generarRecibo: (pagoId) => {
    try {
      const pago = PagoService.getPagoById(pagoId);
      if (!pago) {
        return {
          success: false,
          message: 'Pago no encontrado'
        };
      }

      const reciboId = `REC-${Date.now()}`;
      
      const recibo = {
        // Información del recibo
        id: reciboId,
        numeroRecibo: reciboId,
        fecha: new Date().toLocaleDateString(),
        hora: new Date().toLocaleTimeString(),
        
        // Información del pago
        pagoId: pago.id,
        referencia: pago.referencia,
        monto: pago.monto,
        moneda: pago.moneda,
        metodo: pago.metodo,
        estado: pago.estado,
        
        // Información adicional
        concepto: 'Pago de pedido en LevelUp Store',
        lugarExpedicion: 'CDMX, México',
        selloDigital: `SD-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`,
        
        // Información del comercio
        comercio: {
          nombre: "LevelUp Store",
          rfc: "XXX010101XXX",
          direccion: "Av. Principal 123, CDMX, México",
          telefono: "+52 55 1234 5678"
        },
        
        // Instrucciones
        instrucciones: [
          'Conserve este recibo como comprobante de pago',
          'Para aclaraciones contactar al departamento de cobranza',
          'Este documento es generado electrónicamente'
        ]
      };

      // Guardar recibo
      const recibos = PagoService.getRecibos();
      recibos.push(recibo);
      localStorage.setItem('recibos', JSON.stringify(recibos));

      return {
        success: true,
        recibo,
        message: 'Recibo generado exitosamente'
      };
    } catch (error) {
      console.error('Error al generar recibo:', error);
      return {
        success: false,
        message: 'Error al generar el recibo'
      };
    }
  },

  /**
   * Generar comprobante de pago en efectivo
   * @param {string} pagoId - ID del pago
   * @returns {Object} Comprobante generado
   */
  generarComprobanteEfectivo: (pagoId) => {
    try {
      const pago = PagoService.getPagoById(pagoId);
      if (!pago || pago.metodo !== PagoService.METODOS_PAGO.EFECTIVO) {
        return {
          success: false,
          message: 'Pago en efectivo no encontrado'
        };
      }

      const comprobanteId = `COMP-EF-${Date.now()}`;
      
      const comprobante = {
        // Información del comprobante
        id: comprobanteId,
        numeroComprobante: comprobanteId,
        fecha: new Date().toLocaleDateString(),
        hora: new Date().toLocaleTimeString(),
        
        // Información del pago
        pagoId: pago.id,
        referencia: pago.referencia,
        monto: pago.monto,
        montoRecibido: pago.datosEfectivo.montoRecibido,
        cambio: pago.datosEfectivo.cambioPara,
        
        // Información del cliente
        recibidoDe: pago.datosEfectivo.recibidoPor || 'Cliente',
        concepto: 'Pago en efectivo por pedido',
        puntoEntrega: pago.datosEfectivo.puntoEntrega,
        
        // Firmas
        firmaRecibido: '___________________',
        nombreRecibido: 'Encargado de caja',
        
        // Instrucciones
        notas: [
          'Este comprobante no es una factura',
          'Presente este documento al recoger su pedido',
          'Consérvelo para cualquier aclaración'
        ]
      };

      // Guardar comprobante
      const comprobantes = PagoService.getComprobantes();
      comprobantes.push(comprobante);
      localStorage.setItem('comprobantes', JSON.stringify(comprobantes));

      return {
        success: true,
        comprobante,
        message: 'Comprobante generado exitosamente'
      };
    } catch (error) {
      console.error('Error al generar comprobante:', error);
      return {
        success: false,
        message: 'Error al generar el comprobante'
      };
    }
  },

  // ==================== VALIDACIONES ====================

  /**
   * Validar datos de tarjeta de crédito/débito
   * @param {Object} tarjetaData - Datos de la tarjeta
   * @returns {Object} Resultado de la validación
   */
  validarTarjeta: (tarjetaData) => {
    const errors = {};

    // Validar número de tarjeta
    if (!tarjetaData.numero || tarjetaData.numero.trim() === '') {
      errors.numero = 'Número de tarjeta requerido';
    } else {
      const numeroLimpio = tarjetaData.numero.replace(/\s/g, '');
      if (numeroLimpio.length < 15 || numeroLimpio.length > 19) {
        errors.numero = 'Número de tarjeta inválido (debe tener 15-19 dígitos)';
      } else if (!PagoService.validarLuhn(numeroLimpio)) {
        errors.numero = 'Número de tarjeta no válido';
      }
    }

    // Validar nombre
    if (!tarjetaData.nombre || tarjetaData.nombre.trim() === '') {
      errors.nombre = 'Nombre en la tarjeta requerido';
    } else if (tarjetaData.nombre.trim().length < 3) {
      errors.nombre = 'Nombre demasiado corto';
    }

    // Validar fecha de vencimiento
    if (!tarjetaData.vencimiento || tarjetaData.vencimiento.trim() === '') {
      errors.vencimiento = 'Fecha de vencimiento requerida';
    } else if (!/^\d{2}\/\d{2,4}$/.test(tarjetaData.vencimiento)) {
      errors.vencimiento = 'Formato inválido (MM/AA o MM/AAAA)';
    } else {
      const [mesStr, anioStr] = tarjetaData.vencimiento.split('/');
      const mes = parseInt(mesStr);
      let anio = parseInt(anioStr);
      
      // Ajustar año si es de 2 dígitos
      if (anioStr.length === 2) {
        anio += 2000; // Asumimos siglo 21
      }
      
      const ahora = new Date();
      const mesActual = ahora.getMonth() + 1;
      const anioActual = ahora.getFullYear();

      if (mes < 1 || mes > 12) {
        errors.vencimiento = 'Mes inválido';
      } else if (anio < anioActual || (anio === anioActual && mes < mesActual)) {
        errors.vencimiento = 'Tarjeta expirada';
      }
    }

    // Validar CVV
    if (!tarjetaData.cvv || tarjetaData.cvv.trim() === '') {
      errors.cvv = 'CVV requerido';
    } else if (!/^\d{3,4}$/.test(tarjetaData.cvv)) {
      errors.cvv = 'CVV inválido (3 o 4 dígitos)';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validar datos de PayPal
   * @param {Object} paypalData - Datos de PayPal
   * @returns {Object} Resultado de la validación
   */
  validarPayPal: (paypalData) => {
    const errors = {};

    // Validar email de PayPal
    if (!paypalData.email || paypalData.email.trim() === '') {
      errors.email = 'Email de PayPal requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paypalData.email)) {
      errors.email = 'Email inválido';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validar datos de pago en efectivo
   * @param {Object} efectivoData - Datos del pago en efectivo
   * @param {number} monto - Monto a pagar
   * @returns {Object} Resultado de la validación
   */
  validarEfectivo: (efectivoData, monto) => {
    const errors = {};

    // Validar monto recibido
    if (efectivoData.montoRecibido) {
      const montoRecibido = parseFloat(efectivoData.montoRecibido);
      if (isNaN(montoRecibido)) {
        errors.montoRecibido = 'Monto recibido inválido';
      } else if (montoRecibido < monto) {
        errors.montoRecibido = `El monto recibido ($${montoRecibido}) es menor al total ($${monto})`;
      }
    }

    // Validar punto de entrega
    if (!efectivoData.puntoEntrega || efectivoData.puntoEntrega.trim() === '') {
      errors.puntoEntrega = 'Punto de entrega requerido';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validar datos de transferencia bancaria
   * @param {Object} transferenciaData - Datos de la transferencia
   * @returns {Object} Resultado de la validación
   */
  validarTransferencia: (transferenciaData) => {
    const errors = {};

    // Validar banco emisor
    if (!transferenciaData.bancoEmisor || transferenciaData.bancoEmisor.trim() === '') {
      errors.bancoEmisor = 'Banco emisor requerido';
    }

    // Validar cuenta emisor
    if (!transferenciaData.cuentaEmisor || transferenciaData.cuentaEmisor.trim() === '') {
      errors.cuentaEmisor = 'Número de cuenta requerido';
    } else if (!/^\d{10,20}$/.test(transferenciaData.cuentaEmisor.replace(/\s/g, ''))) {
      errors.cuentaEmisor = 'Número de cuenta inválido';
    }

    // Validar referencia
    if (!transferenciaData.referencia || transferenciaData.referencia.trim() === '') {
      errors.referencia = 'Referencia de transferencia requerida';
    }

    // Validar nombre del ordenante
    if (!transferenciaData.nombreOrdenante || transferenciaData.nombreOrdenante.trim() === '') {
      errors.nombreOrdenante = 'Nombre del ordenante requerido';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Validar transición de estado de pago
   * @param {string} estadoActual - Estado actual
   * @param {string} nuevoEstado - Nuevo estado propuesto
   * @returns {boolean} True si la transición es válida
   */
  validarTransicionEstado: (estadoActual, nuevoEstado) => {
    const transicionesPermitidas = {
      [PagoService.ESTADOS_PAGO.PENDIENTE]: [
        PagoService.ESTADOS_PAGO.COMPLETADO, 
        PagoService.ESTADOS_PAGO.CANCELADO, 
        PagoService.ESTADOS_PAGO.RECHAZADO
      ],
      [PagoService.ESTADOS_PAGO.PENDIENTE_VERIFICACION]: [
        PagoService.ESTADOS_PAGO.COMPLETADO, 
        PagoService.ESTADOS_PAGO.RECHAZADO, 
        PagoService.ESTADOS_PAGO.CANCELADO
      ],
      [PagoService.ESTADOS_PAGO.COMPLETADO]: [
        PagoService.ESTADOS_PAGO.REEMBOLSADO, 
        PagoService.ESTADOS_PAGO.RECHAZADO
      ],
      [PagoService.ESTADOS_PAGO.REEMBOLSADO]: [], // No se puede cambiar desde reembolsado
      [PagoService.ESTADOS_PAGO.CANCELADO]: [], // No se puede cambiar desde cancelado
      [PagoService.ESTADOS_PAGO.RECHAZADO]: [PagoService.ESTADOS_PAGO.PENDIENTE] // Se puede reintentar
    };

    return transicionesPermitidas[estadoActual]?.includes(nuevoEstado) || false;
  },

  // ==================== UTILIDADES ====================

  /**
   * Validar número de tarjeta con algoritmo de Luhn
   * @param {string} numero - Número de tarjeta
   * @returns {boolean} True si es válido
   */
  validarLuhn: (numero) => {
    let suma = 0;
    let par = false;
    
    // Eliminar espacios y caracteres no numéricos
    const numLimpio = numero.replace(/\D/g, '');
    
    if (numLimpio.length === 0) return false;
    
    for (let i = numLimpio.length - 1; i >= 0; i--) {
      let digito = parseInt(numLimpio.charAt(i), 10);
      
      if (par) {
        digito *= 2;
        if (digito > 9) {
          digito -= 9;
        }
      }
      
      suma += digito;
      par = !par;
    }
    
    return suma % 10 === 0;
  },

  /**
   * Detectar tipo de tarjeta
   * @param {string} numero - Número de tarjeta
   * @returns {string} Tipo de tarjeta
   */
  detectarTipoTarjeta: (numero) => {
    const num = numero.replace(/\s/g, '');
    
    // Visa
    if (/^4[0-9]{12}(?:[0-9]{3})?$/.test(num)) {
      return 'Visa';
    }
    // MasterCard
    if (/^5[1-5][0-9]{14}$/.test(num)) {
      return 'MasterCard';
    }
    // American Express
    if (/^3[47][0-9]{13}$/.test(num)) {
      return 'American Express';
    }
    // Discover
    if (/^6(?:011|5[0-9]{2})[0-9]{12}$/.test(num)) {
      return 'Discover';
    }
    
    return 'Desconocido';
  },

  /**
   * Detectar marca de tarjeta
   * @param {string} numero - Número de tarjeta
   * @returns {string} Marca de tarjeta
   */
  detectarMarcaTarjeta: (numero) => {
    const num = numero.replace(/\s/g, '');
    
    // Identificar por BIN (Bank Identification Number)
    const bins = {
      '4': 'Visa',
      '51': 'MasterCard',
      '52': 'MasterCard',
      '53': 'MasterCard',
      '54': 'MasterCard',
      '55': 'MasterCard',
      '34': 'American Express',
      '37': 'American Express',
      '6011': 'Discover',
      '65': 'Discover'
    };
    
    for (const [bin, marca] of Object.entries(bins)) {
      if (num.startsWith(bin)) {
        return marca;
      }
    }
    
    return 'Otra';
  },

  /**
   * Detectar banco por número de tarjeta (simulación)
   * @param {string} numero - Número de tarjeta
   * @returns {string} Nombre del banco
   */
  detectarBanco: (numero) => {
    // Simulación simple basada en primeros dígitos
    const primerosCuatro = numero.substring(0, 4);
    
    const bancos = {
      '4000': 'BBVA',
      '5000': 'Banamex',
      '5100': 'Santander',
      '5200': 'HSBC',
      '5300': 'Banorte',
      '5400': 'ScotiaBank',
      '5500': 'Inbursa',
      '3400': 'American Express',
      '3700': 'American Express',
      '6011': 'Discover'
    };
    
    return bancos[primerosCuatro] || 'Banco desconocido';
  },

  /**
   * Simular autorización bancaria
   * @param {Object} tarjetaData - Datos de la tarjeta
   * @param {number} monto - Monto a autorizar
   * @returns {Object} Resultado de la autorización
   */
  simularAutorizacionBancaria: (tarjetaData, monto) => {
    // Simulación de diferentes escenarios
    const escenarios = [
      { success: true, codigo: '00', mensaje: 'Aprobado', probabilidad: 0.95 },
      { success: false, codigo: '51', mensaje: 'Fondos insuficientes', probabilidad: 0.02 },
      { success: false, codigo: '54', mensaje: 'Tarjeta vencida', probabilidad: 0.01 },
      { success: false, codigo: '61', mensaje: 'Límite excedido', probabilidad: 0.01 },
      { success: false, codigo: '96', mensaje: 'Error del sistema', probabilidad: 0.01 }
    ];
    
    // Seleccionar escenario basado en probabilidad
    let random = Math.random();
    let acumulado = 0;
    let escenarioSeleccionado = escenarios[0];
    
    for (const escenario of escenarios) {
      acumulado += escenario.probabilidad;
      if (random <= acumulado) {
        escenarioSeleccionado = escenario;
        break;
      }
    }
    
    return {
      success: escenarioSeleccionado.success,
      message: escenarioSeleccionado.mensaje,
      codigo: escenarioSeleccionado.codigo,
      codigoAutorizacion: escenarioSeleccionado.success ? 
        `AUTH${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}` : null,
      respuesta: escenarioSeleccionado.mensaje
    };
  },

  /**
   * Simular proceso de PayPal
   * @param {Object} paypalData - Datos de PayPal
   * @param {number} monto - Monto a procesar
   * @returns {Object} Resultado de la simulación
   */
  simularProcesoPayPal: (paypalData, monto) => {
    // Simulación simple
    const exito = Math.random() > 0.1; // 90% de éxito
    
    if (!exito) {
      return {
        success: false,
        message: 'Error al procesar con PayPal. Verifica tus credenciales.',
        codigo: 'PAYPAL_ERROR'
      };
    }
    
    return {
      success: true,
      message: 'Pago con PayPal aprobado',
      transaccionId: `PAYPAL${Date.now()}`,
      payerId: `PAYER${Math.random().toString(36).substr(2, 8)}`,
      estado: 'completed',
      autorizacion: `PPAUTH${Date.now()}`
    };
  },

  // ==================== ESTADÍSTICAS ====================

  /**
   * Obtener estadísticas de pagos
   * @returns {Object} Estadísticas de pagos
   */
  getEstadisticas: () => {
    try {
      const pagos = PagoService.getPagos();
      const reembolsos = PagoService.getReembolsos();
      
      const totalPagos = pagos.length;
      const pagosCompletados = pagos.filter(p => p.estado === PagoService.ESTADOS_PAGO.COMPLETADO).length;
      const pagosPendientes = pagos.filter(p => 
        p.estado === PagoService.ESTADOS_PAGO.PENDIENTE || 
        p.estado === PagoService.ESTADOS_PAGO.PENDIENTE_VERIFICACION
      ).length;
      const pagosRechazados = pagos.filter(p => p.estado === PagoService.ESTADOS_PAGO.RECHAZADO).length;
      const pagosReembolsados = pagos.filter(p => p.estado === PagoService.ESTADOS_PAGO.REEMBOLSADO).length;
      
      // Ventas por método de pago
      const ventasPorMetodo = {};
      pagos.filter(p => p.estado === PagoService.ESTADOS_PAGO.COMPLETADO).forEach(p => {
        ventasPorMetodo[p.metodo] = (ventasPorMetodo[p.metodo] || 0) + p.monto;
      });
      
      // Ventas totales
      const ventasTotales = pagos
        .filter(p => p.estado === PagoService.ESTADOS_PAGO.COMPLETADO)
        .reduce((sum, p) => sum + p.monto, 0);
      
      // Reembolsos totales
      const reembolsosTotales = reembolsos
        .filter(r => r.estado === 'completado')
        .reduce((sum, r) => sum + r.monto, 0);
      
      // Método más popular
      let metodoPopular = 'N/A';
      let maxVentas = 0;
      Object.entries(ventasPorMetodo).forEach(([metodo, ventas]) => {
        if (ventas > maxVentas) {
          maxVentas = ventas;
          metodoPopular = metodo;
        }
      });
      
      // Tasa de conversión (simulada)
      const tasaConversion = totalPagos > 0 ? 
        (pagosCompletados / totalPagos * 100).toFixed(2) : 0;
      
      return {
        totalPagos,
        estados: {
          completados: pagosCompletados,
          pendientes: pagosPendientes,
          rechazados: pagosRechazados,
          reembolsados: pagosReembolsados
        },
        ventasTotales: parseFloat(ventasTotales.toFixed(2)),
        reembolsosTotales: parseFloat(reembolsosTotales.toFixed(2)),
        ventasPorMetodo,
        metodoPopular,
        tasaConversion: `${tasaConversion}%`,
        promedioTicket: pagosCompletados > 0 ? 
          parseFloat((ventasTotales / pagosCompletados).toFixed(2)) : 0
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      return {};
    }
  },

  // ==================== GETTERS ADICIONALES ====================

  /**
   * Obtener todos los reembolsos
   * @returns {Array} Lista de reembolsos
   */
  getReembolsos: () => {
    try {
      const reembolsos = localStorage.getItem('reembolsos');
      return reembolsos ? JSON.parse(reembolsos) : [];
    } catch (error) {
      console.error('Error al obtener reembolsos:', error);
      return [];
    }
  },

  /**
   * Obtener todos los recibos
   * @returns {Array} Lista de recibos
   */
  getRecibos: () => {
    try {
      const recibos = localStorage.getItem('recibos');
      return recibos ? JSON.parse(recibos) : [];
    } catch (error) {
      console.error('Error al obtener recibos:', error);
      return [];
    }
  },

  /**
   * Obtener todos los comprobantes
   * @returns {Array} Lista de comprobantes
   */
  getComprobantes: () => {
    try {
      const comprobantes = localStorage.getItem('comprobantes');
      return comprobantes ? JSON.parse(comprobantes) : [];
    } catch (error) {
      console.error('Error al obtener comprobantes:', error);
      return [];
    }
  },

  /**
   * Formatear monto como moneda
   * @param {number} monto - Monto a formatear
   * @param {string} moneda - Código de moneda
   * @returns {string} Monto formateado
   */
  formatearMoneda: (monto, moneda = 'MXN') => {
    try {
      return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: moneda
      }).format(monto);
    } catch (error) {
      return `$${monto.toFixed(2)}`;
    }
  },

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
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (error) {
      return fechaISO;
    }
  },

  // ==================== SIMULACIONES DE REEMBOLSOS ====================

  /**
   * Simular reembolso con tarjeta
   * @param {Object} pago - Pago original
   * @param {number} monto - Monto a reembolsar
   * @returns {Object} Resultado de la simulación
   */
  simularReembolsoTarjeta: (pago, monto) => {
    // Simulación de reembolso con tarjeta
    const exito = Math.random() > 0.05; // 95% de éxito
    
    if (!exito) {
      return {
        success: false,
        message: 'Error al procesar el reembolso con la tarjeta'
      };
    }
    
    return {
      success: true,
      mensaje: `Reembolso de ${PagoService.formatearMoneda(monto)} procesado a la tarjeta terminada en ${pago.datosTarjeta.ultimosDigitos}`,
      referenciaReembolso: `REF${Date.now()}`,
      tiempoEstimado: '3-5 días hábiles'
    };
  },

  /**
   * Simular reembolso con PayPal
   * @param {Object} pago - Pago original
   * @param {number} monto - Monto a reembolsar
   * @returns {Object} Resultado de la simulación
   */
  simularReembolsoPayPal: (pago, monto) => {
    // Simulación de reembolso con PayPal
    const exito = Math.random() > 0.1; // 90% de éxito
    
    if (!exito) {
      return {
        success: false,
        message: 'Error al procesar el reembolso con PayPal'
      };
    }
    
    return {
      success: true,
      mensaje: `Reembolso de ${PagoService.formatearMoneda(monto)} procesado a PayPal ${pago.datosPayPal.email}`,
      referenciaReembolso: `PPREF${Date.now()}`,
      tiempoEstimado: '24-48 horas'
    };
  },

  /**
   * Simular reembolso en efectivo
   * @param {Object} pago - Pago original
   * @param {number} monto - Monto a reembolsar
   * @returns {Object} Resultado de la simulación
   */
  simularReembolsoEfectivo: (pago, monto) => {
    return {
      success: true,
      mensaje: `Reembolso de ${PagoService.formatearMoneda(monto)} programado para entrega en ${pago.datosEfectivo.puntoEntrega}`,
      referenciaReembolso: `EFREF${Date.now()}`,
      tiempoEstimado: 'Acordar con el cliente',
      instrucciones: 'El cliente debe presentar identificación oficial'
    };
  },

  // ==================== MÉTODOS DE LIMPIEZA ====================

  /**
   * Limpiar datos antiguos (mantenimiento)
   * @param {number} dias - Eliminar pagos más antiguos que X días
   * @returns {Object} Resultado de la limpieza
   */
  limpiarPagosAntiguos: (dias = 90) => {
    try {
      const pagos = PagoService.getPagos();
      const fechaLimite = new Date();
      fechaLimite.setDate(fechaLimite.getDate() - dias);

      const pagosActualizados = pagos.filter(pago => {
        const fechaPago = new Date(pago.fecha);
        // Mantener solo pagos recientes o con estado pendiente
        return fechaPago > fechaLimite || 
               pago.estado === PagoService.ESTADOS_PAGO.PENDIENTE ||
               pago.estado === PagoService.ESTADOS_PAGO.PENDIENTE_VERIFICACION;
      });

      const eliminados = pagos.length - pagosActualizados.length;
      PagoService.guardarPagos(pagosActualizados);
      
      return {
        success: true,
        eliminados,
        message: `Se eliminaron ${eliminados} pagos antiguos`
      };
    } catch (error) {
      console.error('Error al limpiar pagos:', error);
      return {
        success: false,
        message: 'Error al limpiar pagos antiguos'
      };
    }
  },

  /**
   * Reiniciar datos de pagos (para desarrollo/testing)
   * @returns {boolean} True si se reinició correctamente
   */
  reiniciarDatos: () => {
    try {
      localStorage.removeItem('pagos');
      localStorage.removeItem('reembolsos');
      localStorage.removeItem('recibos');
      localStorage.removeItem('comprobantes');
      return true;
    } catch (error) {
      console.error('Error al reiniciar datos:', error);
      return false;
    }
  }
};

// ✅ EXPORTACIÓN - ESTA ES LA PARTE QUE FALTABA
export default PagoService;