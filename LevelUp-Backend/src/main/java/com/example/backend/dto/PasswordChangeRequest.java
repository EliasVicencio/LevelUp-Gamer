package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Solicitud de cambio de contraseña")
public class PasswordChangeRequest {
    @Schema(description = "Contraseña actual del usuario", example = "contraseñaActual123")
    private String currentPassword;
    
    @Schema(description = "Nueva contraseña", example = "nuevaContraseña456")
    private String newPassword;
    
    @Schema(description = "Confirmación de la nueva contraseña", example = "nuevaContraseña456")
    private String confirmPassword;
}