package com.example.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.backend.model.Producto;
import com.example.backend.repository.ProductoRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Service
@Tag(name = "Producto Service", description = "Servicio para la gestión de productos")
public class ProductoService {

    @Autowired
    private ProductoRepository productoRepository;

    @Operation(summary = "Obtener todos los productos", description = "Obtiene la lista de productos activos")
    public List<Producto> obtenerTodosLosProductos() {
        return productoRepository.findByActivoTrue();
    }

    @Operation(summary = "Obtener producto por ID", description = "Obtiene un producto específico por su ID")
    public Optional<Producto> obtenerProductoPorId(Long id) {
        return productoRepository.findById(id);
    }

    @Operation(summary = "Crear producto", description = "Crea un nuevo producto en el sistema")
    public Producto crearProducto(Producto producto) {
        if (productoRepository.existsByCodigo(producto.getCodigo())) {
            throw new RuntimeException("El código del producto ya existe");
        }
        return productoRepository.save(producto);
    }

    @Operation(summary = "Actualizar producto", description = "Actualiza los datos de un producto existente")
    public Producto actualizarProducto(Long id, Producto productoActualizado) {
        return productoRepository.findById(id)
            .map(producto -> {
                producto.setNombre(productoActualizado.getNombre());
                producto.setCategoria(productoActualizado.getCategoria());
                producto.setPrecio(productoActualizado.getPrecio());
                producto.setDescripcion(productoActualizado.getDescripcion());
                producto.setStock(productoActualizado.getStock());
                producto.setImagenUrl(productoActualizado.getImagenUrl());
                return productoRepository.save(producto);
            })
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
    }

    @Operation(summary = "Eliminar producto", description = "Desactiva un producto (eliminación lógica)")
    public void eliminarProducto(Long id) {
        Producto producto = productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        producto.setActivo(false);
        productoRepository.save(producto);
    }
} 