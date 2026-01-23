package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Builder;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValidacionItemDTO {
    private Long productoId;
    private String productoNombre;
    private Integer cantidadSolicitada;
    private Integer stockDisponible;
    private boolean disponible;
    private Double precioUnitario;
    private Double subtotal;
    private String mensaje;
    
    // Métodos de construcción
    public static ValidacionItemDTO valido(Long productoId, String nombre, 
                                           Integer cantidad, Integer stock, 
                                           Double precio) {
        return ValidacionItemDTO.builder()
                .productoId(productoId)
                .productoNombre(nombre)
                .cantidadSolicitada(cantidad)
                .stockDisponible(stock)
                .disponible(true)
                .precioUnitario(precio)
                .subtotal(precio * cantidad)
                .mensaje("Producto disponible")
                .build();
    }
    
    public static ValidacionItemDTO invalido(Long productoId, String nombre, 
                                             Integer cantidad, Integer stock, 
                                             String motivo) {
        return ValidacionItemDTO.builder()
                .productoId(productoId)
                .productoNombre(nombre)
                .cantidadSolicitada(cantidad)
                .stockDisponible(stock)
                .disponible(false)
                .mensaje(motivo)
                .build();
    }
}