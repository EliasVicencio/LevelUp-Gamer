package com.example.backend.model;

public enum EstadoPago {
    PENDIENTE("Pendiente", "El pago está pendiente de procesar"),
    PROCESADO("Procesado", "El pago ha sido procesado"),
    COMPLETADO("Completado", "El pago se ha completado exitosamente"),
    RECHAZADO("Rechazado", "El pago ha sido rechazado"),
    REEMBOLSADO("Reembolsado", "El pago ha sido reembolsado"),
    CANCELADO("Cancelado", "El pago ha sido cancelado");
    
    private final String descripcion;
    private final String mensaje;
    
    EstadoPago(String descripcion, String mensaje) {
        this.descripcion = descripcion;
        this.mensaje = mensaje;
    }
    
    public String getDescripcion() {
        return descripcion;
    }
    
    public String getMensaje() {
        return mensaje;
    }
}