package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Builder;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ItemCostoDTO {
    private Long productoId;
    private String productoNombre;
    private Integer cantidad;
    private Double precioUnitario;
    private Double subtotal;
    private Double impuestos;
    
    public static ItemCostoDTO crear(Long productoId, String nombre, 
                                     Integer cantidad, Double precio) {
        Double subtotal = precio * cantidad;
        Double impuestos = subtotal * 0.16; // IVA 16%
        
        return ItemCostoDTO.builder()
                .productoId(productoId)
                .productoNombre(nombre)
                .cantidad(cantidad)
                .precioUnitario(precio)
                .subtotal(subtotal)
                .impuestos(impuestos)
                .build();
    }
}