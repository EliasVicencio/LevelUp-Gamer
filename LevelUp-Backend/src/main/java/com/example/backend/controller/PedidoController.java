
package com.example.backend.controller;

import com.example.backend.dto.PedidoRequest;
import com.example.backend.service.PedidoService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> crearPedido(
            @RequestBody PedidoRequest request) {

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedido creado exitosamente",
                "data", pedidoService.crearPedido(request)
        ));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> obtenerPedido(
            @PathVariable Long id) {

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedido obtenido",
                "data", pedidoService.obtenerPedido(id)
        ));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> obtenerTodos() {

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedidos obtenidos",
                "data", pedidoService.findAll()
        ));
    }

    @GetMapping("/usuario/{usuarioId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> obtenerPorUsuario(
            @PathVariable Long usuarioId) {

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedidos obtenidos",
                "data", pedidoService.obtenerPedidosPorUsuario(usuarioId)
        ));
    }

    @GetMapping("/estado/{estado}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> obtenerPorEstado(
            @PathVariable String estado) {

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedidos obtenidos",
                "data", pedidoService.findByEstado(estado)
        ));
    }

    @PostMapping("/{id}/cancelar")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> cancelarPedido(
            @PathVariable Long id) {

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedido cancelado",
                "data", pedidoService.cancelarPedido(id)
        ));
    }
}
