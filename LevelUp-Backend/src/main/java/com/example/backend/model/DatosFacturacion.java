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
@Schema(description = "Datos de facturación incrustados")
public class DatosFacturacion {
    
    @Schema(description = "RFC", example = "XAXX010101000")
    private String rfc;
    
    @Schema(description = "Razón social", example = "Juan Pérez S.A. de C.V.")
    private String razonSocial;
    
    @Schema(description = "Régimen fiscal", example = "612")
    private String regimenFiscal;
    
    @Schema(description = "Uso de CFDI", example = "G03")
    private String cfdiUso = "G03";
    
    @Schema(description = "Dirección fiscal", example = "Calle Falsa 123, Ciudad de México")
    private String direccion;
    
    @Schema(description = "Email para factura", example = "facturacion@ejemplo.com")
    private String email;
    
    public boolean esValido() {
        return rfc != null && !rfc.trim().isEmpty() && 
               razonSocial != null && !razonSocial.trim().isEmpty() &&
               regimenFiscal != null && !regimenFiscal.trim().isEmpty();
    }
}