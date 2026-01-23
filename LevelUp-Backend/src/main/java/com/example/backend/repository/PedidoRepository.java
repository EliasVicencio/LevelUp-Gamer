package com.example.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backend.model.Pedido;
import io.swagger.v3.oas.annotations.tags.Tag;

@Repository
@Tag(name = "Pedido Repository", description = "Repositorio para operaciones CRUD de pedidos")
public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByUsuarioId(Long usuarioId);
    List<Pedido> findByEstado(String estado);
} 