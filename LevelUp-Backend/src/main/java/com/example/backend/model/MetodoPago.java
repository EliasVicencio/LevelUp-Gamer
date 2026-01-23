package com.example.backend.model;

public enum MetodoPago {
    TARJETA_CREDITO("Tarjeta de Crédito"),
    TARJETA_DEBITO("Tarjeta de Débito"),
    PAYPAL("PayPal"),
    EFECTIVO("Efectivo"),
    TRANSFERENCIA("Transferencia Bancaria"),
    MERCADO_PAGO("Mercado Pago");
    
    private final String descripcion;
    
    MetodoPago(String descripcion) {
        this.descripcion = descripcion;
    }
    
    public String getDescripcion() {
        return descripcion;
    }
}