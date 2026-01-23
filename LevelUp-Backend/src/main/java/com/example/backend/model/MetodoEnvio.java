package com.example.backend.model;

import java.math.BigDecimal;

public enum MetodoEnvio {
    ESTANDAR("Estándar", 3, "99.00"),
    EXPRESS("Express", 1, "199.00"),
    URGENTE("Urgente", 0, "299.00"),
    GRATIS("Gratis", 5, "0.00"),
    RECOGER_TIENDA("Recoger en tienda", 0, "0.00");
    
    private final String descripcion;
    private final int diasEstimados;
    private final BigDecimal costo;
    
    MetodoEnvio(String descripcion, int diasEstimados, String costoString) {
        this.descripcion = descripcion;
        this.diasEstimados = diasEstimados;
        this.costo = new BigDecimal(costoString);
    }
    
    public String getDescripcion() {
        return descripcion;
    }
    
    public int getDiasEstimados() {
        return diasEstimados;
    }
    
    public BigDecimal getCosto() {
        return costo;
    }
    
    public static MetodoEnvio fromString(String metodo) {
        if (metodo == null) return null;
        
        try {
            return MetodoEnvio.valueOf(metodo.toUpperCase());
        } catch (IllegalArgumentException e) {
            // Si no encuentra por nombre, buscar por descripción
            for (MetodoEnvio metodoEnvio : MetodoEnvio.values()) {
                if (metodoEnvio.getDescripcion().equalsIgnoreCase(metodo)) {
                    return metodoEnvio;
                }
            }
            throw new IllegalArgumentException("Método de envío no válido: " + metodo);
        }
    }
    
    public boolean esGratis() {
        return this == GRATIS || this == RECOGER_TIENDA;
    }
    
    public boolean esRecogerTienda() {
        return this == RECOGER_TIENDA;
    }
    
    public BigDecimal calcularCostoEnvio(BigDecimal subtotal) {
        // Envío gratis para pedidos mayores a $999 (excepto urgente)
        if (subtotal.compareTo(new BigDecimal("999.00")) >= 0 && this != URGENTE) {
            return BigDecimal.ZERO;
        }
        return this.costo;
    }
}