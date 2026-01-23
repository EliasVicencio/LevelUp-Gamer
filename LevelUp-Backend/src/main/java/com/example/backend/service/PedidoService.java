package com.example.backend.service;

import com.example.backend.dto.PedidoDTO;
import com.example.backend.dto.PedidoRequest;
import com.example.backend.model.Pedido;
import com.example.backend.model.Usuario;
import com.example.backend.repository.PedidoRepository;
import com.example.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    // ==================== MÉTODOS BÁSICOS ====================

    public PedidoDTO crearPedido(PedidoRequest request) {
        // 1. Crear o encontrar usuario
        Usuario usuario = usuarioRepository.findById(request.getUsuarioId())
                .orElseGet(() -> {
                    // Crear usuario si no existe
                    Usuario nuevoUsuario = new Usuario();
                    nuevoUsuario.setId(request.getUsuarioId());
                    nuevoUsuario.setNombre("Usuario " + request.getUsuarioId());
                    nuevoUsuario.setEmail("usuario" + request.getUsuarioId() + "@email.com");
                    return usuarioRepository.save(nuevoUsuario);
                });
        
        // 2. Crear pedido
        Pedido pedido = new Pedido();
        pedido.setUsuario(usuario);
        pedido.setFecha(LocalDateTime.now().format(DATE_FORMATTER)); // Guardar como String
        pedido.setEstado("PENDIENTE");
        pedido.setTotal(request.getTotal() != null ? request.getTotal() : 0.0); // Usar el total del request
        
        // 3. Guardar pedido
        pedido = pedidoRepository.save(pedido);
        
        return convertirADTO(pedido);
    }

    public PedidoDTO obtenerPedido(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado con ID: " + id));
        return convertirADTO(pedido);
    }

    public List<PedidoDTO> findAll() {
        List<Pedido> pedidos = pedidoRepository.findAll();
        return pedidos.stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }

    public PedidoDTO cancelarPedido(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido no encontrado con ID: " + id));
        
        pedido.setEstado("CANCELADO");
        pedido = pedidoRepository.save(pedido);
        
        return convertirADTO(pedido);
    }

    public List<PedidoDTO> obtenerPedidosPorUsuario(Long usuarioId) {
        // Verificar que el usuario existe, si no crearlo
        usuarioRepository.findById(usuarioId)
                .orElseGet(() -> {
                    Usuario usuario = new Usuario();
                    usuario.setId(usuarioId);
                    usuario.setNombre("Usuario " + usuarioId);
                    usuario.setEmail("usuario" + usuarioId + "@email.com");
                    return usuarioRepository.save(usuario);
                });
        
        // Mejor crear un método en el repositorio: findByUsuarioId
        return pedidoRepository.findByUsuarioId(usuarioId).stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }

    public List<PedidoDTO> findByEstado(String estado) {
        // Filtrar por estado (idealmente implementar en repositorio)
        return pedidoRepository.findByEstado(estado).stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }

    // ==================== MÉTODO AUXILIAR ====================

    private PedidoDTO convertirADTO(Pedido pedido) {
        if (pedido == null) {
            return null;
        }
        
        PedidoDTO dto = new PedidoDTO();
        dto.setId(pedido.getId());
        
        // Usuario
        if (pedido.getUsuario() != null) {
            dto.setUsuarioId(pedido.getUsuario().getId());
        } else {
            dto.setUsuarioId(null); // Mejor usar null que 0L
        }
        
        dto.setEstado(pedido.getEstado());
      
        
        // Fecha - conversión segura de String a LocalDateTime
        if (pedido.getFecha() != null && !pedido.getFecha().isEmpty()) {
            try {
                dto.setFechaCreacion(LocalDateTime.parse(pedido.getFecha(), DATE_FORMATTER));
            } catch (DateTimeParseException e) {
                // Intentar otros formatos comunes
                try {
                    dto.setFechaCreacion(LocalDateTime.parse(pedido.getFecha()));
                } catch (DateTimeParseException e2) {
                    // Si falla todo, usar fecha actual
                    dto.setFechaCreacion(LocalDateTime.now());
                }
            }
        } else {
            dto.setFechaCreacion(LocalDateTime.now());
        }
        
        return dto;
    }
}