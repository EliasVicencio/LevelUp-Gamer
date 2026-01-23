package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Solicitud de registro de usuario")
public class RegisterRequest {
    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez")
    private String nombre;
    
    @Schema(description = "Email del usuario", example = "juan.perez@ejemplo.com")
    private String email;
    
    @Schema(description = "Contraseña del usuario", example = "miContraseña123")
    private String password;
    
    @Schema(description = "Confirmación de la contraseña", example = "miContraseña123")
    private String confirmPassword;
    
    @Schema(description = "Número de teléfono", example = "+1234567890")
    private String telefono;
    
    @Schema(description = "Dirección de residencia", example = "Calle Principal 123, Ciudad, País")
    private String direccion;
}