package com.example.backend.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Dirección de envío incrustada")
public class DireccionEnvio {
    
    @Schema(description = "Nombre del destinatario", example = "Juan Pérez")
    private String nombre;
    
    @Schema(description = "Apellidos del destinatario", example = "González")
    private String apellidos;
    
    @Schema(description = "Calle", example = "Av. Principal")
    private String calle;
    
    @Schema(description = "Número exterior", example = "123")
    private String numeroExterior;
    
    @Schema(description = "Número interior", example = "A")
    private String numeroInterior;
    
    @Schema(description = "Colonia", example = "Centro")
    private String colonia;
    
    @Schema(description = "Ciudad", example = "Ciudad de México")
    private String ciudad;
    
    @Schema(description = "Estado", example = "CDMX")
    private String estado;
    
    @Schema(description = "Código postal", example = "06000")
    private String codigoPostal;
    
    @Schema(description = "País", example = "México")
    private String pais = "México";
    
    @Schema(description = "Teléfono de contacto", example = "5551234567")
    private String telefono;
    
    @Schema(description = "Email de contacto", example = "juan@example.com")
    private String email;
    
    @Schema(description = "Referencias adicionales", example = "Entre calles Juárez e Hidalgo")
    private String referencias;
    
    public String getDireccionCompleta() {
        return calle + " " + numeroExterior + 
               (numeroInterior != null ? " Int. " + numeroInterior : "") + 
               ", " + colonia + ", " + ciudad + ", " + estado + ", " + codigoPostal;
    }
}