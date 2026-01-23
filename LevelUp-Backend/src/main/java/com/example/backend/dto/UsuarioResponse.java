package com.example.backend.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Respuesta con datos del usuario")
public class UsuarioResponse {
    @Schema(description = "ID del usuario", example = "1")
    private Long id;
    
    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez")
    private String nombre;
    
    @Schema(description = "Email del usuario", example = "juan.perez@ejemplo.com")
    private String email;
    
    @Schema(description = "Número de teléfono", example = "+1234567890")
    private String telefono;
    
    @Schema(description = "Dirección de residencia", example = "Calle Principal 123, Ciudad, País")
    private String direccion;
    
    @Schema(description = "Rol del usuario", example = "USER", allowableValues = {"USER", "ADMIN"})
    private String rol;
    
    @Schema(description = "Estado del usuario", example = "ACTIVO", allowableValues = {"ACTIVO", "INACTIVO"})
    private String estado;
    
    @Schema(description = "Fecha y hora de registro", example = "2024-01-15T10:30:00")
    private LocalDateTime fechaRegistro;
    
    @Schema(description = "Fecha y hora del último acceso", example = "2024-01-20T14:25:00")
    private LocalDateTime ultimoAcceso;
}