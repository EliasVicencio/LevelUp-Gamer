package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PedidoDTO {
    private Long id;
    private String numeroPedido;
    private Long usuarioId;
    private String usuarioNombre;
    private String usuarioEmail;
    private List<PedidoItemDTO> items;
    private Double total;
    private String estado;
    private String direccionEnvio;
    private String metodoPago;
    private String metodoEnvio;
    private String observaciones;
    private LocalDateTime fechaCreacion;
    private LocalDateTime fechaActualizacion;
    private LocalDateTime fechaEnvio;
    private LocalDateTime fechaEntrega;
    
    // Campos opcionales que pueden no estar presentes en todos los pedidos
    private Double subtotal;
    private Double impuestos;
    private Double costoEnvio;
    private String guiaEnvio;
    private String paqueteria;
    private String urlSeguimiento;
    private List<String> notasInternas;
    private DatosFacturacionDTO datosFacturacion;
    private FacturaDTO factura;
    private EstadisticasDTO estadisticas;
}

// DTOs adicionales necesarios
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class DatosFacturacionDTO {
    private String rfc;
    private String razonSocial;
    private String domicilioFiscal;
    private String regimenFiscal;
    private String usoCFDI;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class FacturaDTO {
    private String uuid;
    private String serie;
    private String folio;
    private LocalDateTime fechaEmision;
    private String estadoSAT;
    private String xml;
    private String pdf;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class EstadisticasDTO {
    private Long tiempoProcesamientoHoras;
    private Double satisfaccionCliente;
    private Integer calificacion;
}