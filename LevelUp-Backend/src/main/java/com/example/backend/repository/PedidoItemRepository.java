package com.example.backend.repository;

import com.example.backend.model.PedidoItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoItemRepository extends JpaRepository<PedidoItem, Long> {
    
    // ==================== MÉTODOS BÁSICOS (generados automáticamente) ====================
    
    // Buscar items por ID de pedido
    List<PedidoItem> findByPedidoId(Long pedidoId);
    
    // Buscar items por ID de producto
    List<PedidoItem> findByProductoId(Long productoId);
    
    // Verificar si un producto está en algún pedido
    boolean existsByProductoId(Long productoId);
    
    // Eliminar items por ID de pedido
    void deleteByPedidoId(Long pedidoId);
    
    // ==================== MÉTODOS CON QUERIES PERSONALIZADAS ====================
    
    // Buscar items por estado de pedido
    @Query("SELECT pi FROM PedidoItem pi WHERE pi.pedido.estado = :estado")
    List<PedidoItem> findByEstadoPedido(@Param("estado") String estado);
    
    // Sumar cantidad de un producto en todos los pedidos
    @Query("SELECT SUM(pi.cantidad) FROM PedidoItem pi WHERE pi.producto.id = :productoId")
    Integer sumCantidadByProductoId(@Param("productoId") Long productoId);
    
    // Buscar productos más vendidos
    @Query("SELECT pi.producto.id, pi.producto.nombre, SUM(pi.cantidad) as totalVendido " +
           "FROM PedidoItem pi " +
           "GROUP BY pi.producto.id, pi.producto.nombre " +
           "ORDER BY totalVendido DESC")
    List<Object[]> findProductosMasVendidos();
}