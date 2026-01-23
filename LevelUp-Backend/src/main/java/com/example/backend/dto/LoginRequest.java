package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Solicitud de login")
public class LoginRequest {
    @Schema(description = "Email del usuario", example = "usuario@ejemplo.com")
    private String email;
    
    @Schema(description = "Contraseña del usuario", example = "miContraseña123")
    private String password;
}