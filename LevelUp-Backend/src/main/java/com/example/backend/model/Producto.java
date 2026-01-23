package com.example.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Entity
@Table(name = "productos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Entidad que representa un producto del catálogo")
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del producto", example = "1")
    private Long id;
    
    @Schema(description = "Código único del producto", example = "PROD-001")
    private String codigo;
    
    @Schema(description = "Nombre del producto", example = "Laptop Gaming")
    private String nombre;
    
    @Schema(description = "Categoría del producto", example = "Tecnología")
    private String categoria;
    
    @Schema(description = "Precio del producto", example = "999.99")
    private Double precio;
    
    @Schema(description = "Descripción detallada del producto", example = "Laptop gaming con procesador Intel i7 y tarjeta gráfica RTX 3060")
    private String descripcion;
    
    @Schema(description = "Cantidad disponible en stock", example = "50")
    private Integer stock;
    
    @Schema(description = "URL de la imagen del producto", example = "https://ejemplo.com/imagen.jpg")
    private String imagenUrl;
    
    @Schema(description = "Estado de activación del producto", example = "true")
    private boolean activo = true;
}  