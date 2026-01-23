package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EstadisticasPedidosDTO {
    private Long totalPedidos;
    private Long pedidosPendientes;
    private Long pedidosProcesando;
    private Long pedidosCompletados;
    private Long pedidosCancelados;
    private Double ventasTotales;
    private Double promedioTicket;
}