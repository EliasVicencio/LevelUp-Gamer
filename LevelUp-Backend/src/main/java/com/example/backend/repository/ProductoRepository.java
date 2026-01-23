package com.example.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.backend.model.Producto;
import io.swagger.v3.oas.annotations.tags.Tag;

@Repository
@Tag(name = "Producto Repository", description = "Repositorio para operaciones CRUD de productos")
public interface ProductoRepository extends JpaRepository<Producto, Long> {
    Optional<Producto> findByCodigo(String codigo);
    List<Producto> findByActivoTrue();
    List<Producto> findByCategoriaAndActivoTrue(String categoria);
    boolean existsByCodigo(String codigo);
} 