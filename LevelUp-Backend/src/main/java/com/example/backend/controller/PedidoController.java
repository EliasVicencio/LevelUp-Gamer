package com.example.backend.controller;

import com.example.backend.dto.*;
import com.example.backend.service.PedidoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    @PostMapping
    public ResponseEntity<?> crearPedido(@RequestBody PedidoRequest request) {
        try {
            PedidoDTO pedido = pedidoService.crearPedido(request);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedido creado exitosamente",
                "data", pedido
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPedido(@PathVariable Long id) {
        try {
            PedidoDTO pedido = pedidoService.obtenerPedido(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedido obtenido",
                "data", pedido
            ));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @GetMapping
    public ResponseEntity<?> obtenerTodos() {
        try {
            List<PedidoDTO> pedidos = pedidoService.findAll();
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedidos obtenidos",
                "data", pedidos
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<?> obtenerPorUsuario(@PathVariable Long usuarioId) {
        try {
            List<PedidoDTO> pedidos = pedidoService.obtenerPedidosPorUsuario(usuarioId);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedidos obtenidos",
                "data", pedidos
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @GetMapping("/estado/{estado}")
    public ResponseEntity<?> obtenerPorEstado(@PathVariable String estado) {
        try {
            List<PedidoDTO> pedidos = pedidoService.findByEstado(estado);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedidos obtenidos",
                "data", pedidos
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @PostMapping("/{id}/cancelar")
    public ResponseEntity<?> cancelarPedido(@PathVariable Long id) {
        try {
            PedidoDTO pedido = pedidoService.cancelarPedido(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Pedido cancelado",
                "data", pedido
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }
}