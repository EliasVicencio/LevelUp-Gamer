package com.example.backend.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Builder;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CalculoCostoDTO {
    private Double subtotal;
    private Double impuestos;
    private Double envio;
    private Double total;
    private String mensaje;
    private List<ItemCostoDTO> itemsDetalle;
    
    // Métodos de construcción
    public static CalculoCostoDTO crear(Double subtotal, Double impuestos, 
                                        Double envio, List<ItemCostoDTO> items) {
        return CalculoCostoDTO.builder()
                .subtotal(subtotal)
                .impuestos(impuestos)
                .envio(envio)
                .total(subtotal + impuestos + envio)
                .mensaje("Cálculo completado exitosamente")
                .itemsDetalle(items)
                .build();
    }
    
    public static CalculoCostoDTO error(String mensaje) {
        return CalculoCostoDTO.builder()
                .subtotal(0.0)
                .impuestos(0.0)
                .envio(0.0)
                .total(0.0)
                .mensaje(mensaje)
                .build();
    }
}