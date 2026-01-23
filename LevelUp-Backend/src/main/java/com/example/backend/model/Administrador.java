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
@Table(name = "Administradores")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Entidad que representa un administrador del sistema")
public class Administrador {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del administrador", example = "1")
    private Long Id;
    
    @Schema(description = "Correo electrónico del administrador", example = "admin@tienda.com")
    private String correo;
    
    @Schema(description = "Contraseña del administrador", example = "admin123")
    private String contraseña;
} 