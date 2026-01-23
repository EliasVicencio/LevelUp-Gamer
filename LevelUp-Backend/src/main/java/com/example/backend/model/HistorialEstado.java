package com.example.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Entity
@Table(name = "historial_estados")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Entidad que representa el historial de cambios de estado de un pedido")
public class HistorialEstado {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del historial", example = "1")
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pedido_id", nullable = false)
    @Schema(description = "Pedido al que pertenece este historial")
    private Pedido pedido;
    
    @Column(name = "estado", nullable = false, length = 50)
    @Schema(description = "Estado del pedido", example = "CONFIRMADO")
    private String estado;
    
    @Column(name = "descripcion", length = 500)
    @Schema(description = "Descripción del cambio", example = "Pago confirmado")
    private String descripcion;
    
    @Column(name = "usuario", length = 100)
    @Schema(description = "Usuario que realizó el cambio", example = "sistema")
    private String usuario;
    
    @Column(name = "fecha_cambio", nullable = false)
    @Schema(description = "Fecha del cambio")
    private LocalDateTime fechaCambio;
    
    // Constructor para fácil creación
    public HistorialEstado(Pedido pedido, String estado, String descripcion, String usuario) {
        this.pedido = pedido;
        this.estado = estado;
        this.descripcion = descripcion;
        this.usuario = usuario;
        this.fechaCambio = LocalDateTime.now();
    }
}