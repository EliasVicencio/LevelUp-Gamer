package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Builder;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValidacionPedidoDTO {
    private boolean disponible;
    private String mensaje;
    private List<ValidacionItemDTO> itemsValidados;
    private Double totalEstimado;
    private Double impuestosEstimados;
    private Double envioEstimado;
    private Double totalFinal;
    
    // Métodos de construcción
    public static ValidacionPedidoDTO valido(String mensaje, Double total) {
        return ValidacionPedidoDTO.builder()
                .disponible(true)
                .mensaje(mensaje)
                .totalEstimado(total)
                .totalFinal(total)
                .build();
    }
    
    public static ValidacionPedidoDTO invalido(String mensaje) {
        return ValidacionPedidoDTO.builder()
                .disponible(false)
                .mensaje(mensaje)
                .build();
    }
}