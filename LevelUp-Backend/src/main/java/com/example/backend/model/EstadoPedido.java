package com.example.backend.model;

public enum EstadoPedido {
    PENDIENTE("Pendiente", "El pedido ha sido creado pero aún no se ha procesado"),
    CONFIRMADO("Confirmado", "El pedido ha sido confirmado y está listo para procesar"),
    PREPARANDO("Preparando", "El pedido está siendo preparado para envío"),
    ENVIADO("Enviado", "El pedido ha sido enviado al cliente"),
    ENTREGADO("Entregado", "El pedido ha sido entregado al cliente"),
    CANCELADO("Cancelado", "El pedido ha sido cancelado"),
    DEVUELTO("Devuelto", "El pedido ha sido devuelto por el cliente");
    
    private final String descripcion;
    private final String mensaje;
    
    EstadoPedido(String descripcion, String mensaje) {
        this.descripcion = descripcion;
        this.mensaje = mensaje;
    }
    
    public String getDescripcion() {
        return descripcion;
    }
    
    public String getMensaje() {
        return mensaje;
    }
    
    public boolean puedeCambiarA(EstadoPedido nuevoEstado) {
        switch (this) {
            case PENDIENTE:
                return nuevoEstado == CONFIRMADO || nuevoEstado == CANCELADO;
            case CONFIRMADO:
                return nuevoEstado == PREPARANDO || nuevoEstado == CANCELADO;
            case PREPARANDO:
                return nuevoEstado == ENVIADO || nuevoEstado == CANCELADO;
            case ENVIADO:
                return nuevoEstado == ENTREGADO || nuevoEstado == DEVUELTO;
            case ENTREGADO:
                return nuevoEstado == DEVUELTO;
            default:
                return false;
        }
    }
}