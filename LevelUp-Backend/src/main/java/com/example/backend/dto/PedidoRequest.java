package com.example.backend.dto;

import jakarta.validation.constraints.*;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

public class PedidoRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;

    @NotNull(message = "El ID del usuario es obligatorio")
    @Positive(message = "El ID del usuario debe ser positivo")
    private Long usuarioId;

    @NotEmpty(message = "El pedido debe tener al menos un item")
    private List<ItemPedidoRequest> items;

    private Double total;

    @NotBlank(message = "El estado es obligatorio")
    private String estado;

    @NotBlank(message = "La dirección de envío es obligatoria")
    @Size(min = 5, max = 200, message = "La dirección debe tener entre 5 y 200 caracteres")
    private String direccionEnvio;

    @NotBlank(message = "El método de pago es obligatorio")
    private String metodoPago;

    private String metodoEnvio;
    private String observaciones;
    private LocalDateTime fechaCreacion;
    private LocalDateTime fechaActualizacion;

    // Constructor vacío
    public PedidoRequest() {}

    // Constructor básico para creación
    public PedidoRequest(Long usuarioId, List<ItemPedidoRequest> items, String direccionEnvio, String metodoPago) {
        this.usuarioId = usuarioId;
        this.items = items;
        this.direccionEnvio = direccionEnvio;
        this.metodoPago = metodoPago;
        this.estado = "PENDIENTE";
        this.fechaCreacion = LocalDateTime.now();
    }

    // Constructor completo
    public PedidoRequest(Long id, Long usuarioId, List<ItemPedidoRequest> items, Double total, 
                         String estado, String direccionEnvio, String metodoPago, String metodoEnvio,
                         String observaciones, LocalDateTime fechaCreacion, LocalDateTime fechaActualizacion) {
        this.id = id;
        this.usuarioId = usuarioId;
        this.items = items;
        this.total = total;
        this.estado = estado;
        this.direccionEnvio = direccionEnvio;
        this.metodoPago = metodoPago;
        this.metodoEnvio = metodoEnvio;
        this.observaciones = observaciones;
        this.fechaCreacion = fechaCreacion;
        this.fechaActualizacion = fechaActualizacion;
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public List<ItemPedidoRequest> getItems() { return items; }
    public void setItems(List<ItemPedidoRequest> items) { this.items = items; }

    public Double getTotal() { return total; }
    public void setTotal(Double total) { this.total = total; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getDireccionEnvio() { return direccionEnvio; }
    public void setDireccionEnvio(String direccionEnvio) { this.direccionEnvio = direccionEnvio; }

    public String getMetodoPago() { return metodoPago; }
    public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }

    public String getMetodoEnvio() { return metodoEnvio; }
    public void setMetodoEnvio(String metodoEnvio) { this.metodoEnvio = metodoEnvio; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }

    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion) { this.fechaCreacion = fechaCreacion; }

    public LocalDateTime getFechaActualizacion() { return fechaActualizacion; }
    public void setFechaActualizacion(LocalDateTime fechaActualizacion) { this.fechaActualizacion = fechaActualizacion; }

    // Método para calcular el total automáticamente
    public void calcularTotal(List<Producto> productos) {
        if (items != null && !items.isEmpty() && productos != null) {
            this.total = 0.0;
            for (ItemPedidoRequest item : items) {
                for (Producto producto : productos) {
                    if (producto.getId().equals(item.getProductoId())) {
                        this.total += producto.getPrecio() * item.getCantidad();
                        break;
                    }
                }
            }
        } else {
            this.total = 0.0;
        }
    }

    // Validación adicional
    public void validar() {
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("El pedido debe contener al menos un item");
        }
        
        for (ItemPedidoRequest item : items) {
            if (item.getCantidad() <= 0) {
                throw new IllegalArgumentException("La cantidad de cada item debe ser mayor a 0");
            }
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof PedidoRequest)) return false;
        PedidoRequest that = (PedidoRequest) o;
        return Objects.equals(id, that.id) &&
               Objects.equals(usuarioId, that.usuarioId) &&
               Objects.equals(total, that.total);
    }

    @Override
    public int hashCode() { 
        return Objects.hash(id, usuarioId, total); 
    }

    @Override
    public String toString() {
        return "PedidoRequest{" +
                "id=" + id +
                ", usuarioId=" + usuarioId +
                ", itemsCount=" + (items != null ? items.size() : 0) +
                ", total=" + total +
                ", estado='" + estado + '\'' +
                ", direccionEnvio='" + direccionEnvio + '\'' +
                ", metodoPago='" + metodoPago + '\'' +
                ", metodoEnvio='" + metodoEnvio + '\'' +
                ", observaciones='" + observaciones + '\'' +
                ", fechaCreacion=" + fechaCreacion +
                ", fechaActualizacion=" + fechaActualizacion +
                '}';
    }
}

// Clase auxiliar ItemPedidoRequest
class ItemPedidoRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotNull(message = "El ID del producto es obligatorio")
    private Long productoId;

    @NotNull(message = "La cantidad es obligatoria")
    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    private Integer cantidad;

    // Constructor vacío
    public ItemPedidoRequest() {}

    // Constructor completo
    public ItemPedidoRequest(Long productoId, Integer cantidad) {
        this.productoId = productoId;
        this.cantidad = cantidad;
    }

    // Getters y Setters
    public Long getProductoId() { return productoId; }
    public void setProductoId(Long productoId) { this.productoId = productoId; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }

    @Override
    public String toString() {
        return "ItemPedidoRequest{" +
                "productoId=" + productoId +
                ", cantidad=" + cantidad +
                '}';
    }
}

// Clase Producto auxiliar para el cálculo
class Producto implements Serializable {
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private String nombre;
    private Double precio;
    private Integer stock;
    
    // Constructor vacío
    public Producto() {}
    
    // Constructor completo
    public Producto(Long id, String nombre, Double precio, Integer stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.stock = stock;
    }
    
    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    
    public Double getPrecio() { return precio; }
    public void setPrecio(Double precio) { this.precio = precio; }
    
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
}