package com.example.backend.model;

import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import io.swagger.v3.oas.annotations.media.Schema;

@Entity
@Table(name = "pedidos")
@Schema(description = "Entidad que representa un pedido de compra")
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del pedido", example = "1")
    private Long id;
    
    @ManyToOne
    @Schema(description = "Usuario que realizó el pedido")
    private Usuario usuario;
    
    @Schema(description = "Total del pedido", example = "150.75")
    private Double total;
    
    @Schema(description = "Estado del pedido", example = "pendiente", allowableValues = {"completado", "en-proceso", "pendiente"})
    private String estado; // "completado", "en-proceso", "pendiente"
    
    @Schema(description = "Fecha del pedido", example = "2024-01-15")
    private String fecha;
    
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    @Schema(description = "Items incluidos en el pedido")
    private List<PedidoItem> items;

    // Constructor por defecto
    public Pedido() {
    }

    // Constructor con todos los campos
    public Pedido(Long id, Usuario usuario, Double total, String estado, String fecha, List<PedidoItem> items) {
        this.id = id;
        this.usuario = usuario;
        this.total = total;
        this.estado = estado;
        this.fecha = fecha;
        this.items = items;
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Double getTotal() {
        return total;
    }

    public void setTotal(Double total) {
        this.total = total;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getFecha() {
        return fecha;
    }

    public void setFecha(String fecha) {
        this.fecha = fecha;
    }

    public List<PedidoItem> getItems() {
        return items;
    }

    public void setItems(List<PedidoItem> items) {
        this.items = items;
    }

    // Métodos equals, hashCode y toString
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Pedido)) return false;
        Pedido pedido = (Pedido) o;
        return id != null && id.equals(pedido.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return "Pedido{" +
                "id=" + id +
                ", usuario=" + (usuario != null ? usuario.getId() : "null") +
                ", total=" + total +
                ", estado='" + estado + '\'' +
                ", fecha='" + fecha + '\'' +
                ", items=" + (items != null ? items.size() : 0) + " items" +
                '}';
    }
}