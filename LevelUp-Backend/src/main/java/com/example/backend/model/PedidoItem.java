package com.example.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Entity
@Table(name = "pedido_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Entidad que representa un item dentro de un pedido")
public class PedidoItem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del item del pedido", example = "1")
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "pedido_id")
    @Schema(description = "Pedido al que pertenece este item")
    private Pedido pedido;
    
    @ManyToOne
    @JoinColumn(name = "producto_id")
    @Schema(description = "Producto asociado a este item")
    private Producto producto;
    
    @Schema(description = "Cantidad del producto", example = "2")
    private Integer cantidad;
    
    @Schema(description = "Precio unitario del producto en el momento del pedido", example = "25.50")
    private Double precioUnitario;
    
    @Schema(description = "Subtotal del item (cantidad * precio unitario)", example = "51.00")
    private Double subtotal;
    
    // Método para calcular subtotal
    public void calcularSubtotal() {
        if (this.cantidad != null && this.precioUnitario != null) {
            this.subtotal = this.cantidad * this.precioUnitario;
        }
    }
}