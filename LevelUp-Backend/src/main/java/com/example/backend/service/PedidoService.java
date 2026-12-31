
package com.example.backend.service;

import com.example.backend.dto.PedidoDTO;
import com.example.backend.dto.PedidoItemDTO;
import com.example.backend.dto.PedidoRequest;
import com.example.backend.dto.ItemPedidoRequest;
import com.example.backend.model.Pedido;
import com.example.backend.model.PedidoItem;
import com.example.backend.model.Producto;
import com.example.backend.model.Usuario;
import com.example.backend.repository.PedidoRepository;
import com.example.backend.repository.ProductoRepository;
import com.example.backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    // ==================== CREAR PEDIDO ====================

    public PedidoDTO crearPedido(PedidoRequest request) {

        Usuario usuario = obtenerUsuarioActual();

        if (request.getUsuarioId() != null
                && !usuario.getId().equals(request.getUsuarioId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No puedes crear pedidos para otro usuario"
            );
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El pedido debe contener al menos un producto"
            );
        }

        Pedido pedido = new Pedido();
        pedido.setUsuario(usuario);
        pedido.setFecha(LocalDateTime.now().format(DATE_FORMATTER));
        pedido.setEstado("PENDIENTE");

        List<PedidoItem> items = new ArrayList<>();
        Map<Long, Long> cantidades = new HashMap<>();
        BigDecimal total = BigDecimal.ZERO;

        // Agrupar cantidades de productos repetidos
        for (ItemPedidoRequest itemRequest : request.getItems()) {

            if (itemRequest == null
                    || itemRequest.getProductoId() == null
                    || itemRequest.getProductoId() <= 0
                    || itemRequest.getCantidad() == null
                    || itemRequest.getCantidad() <= 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Producto o cantidad no valida"
                );
            }

            cantidades.merge(
                    itemRequest.getProductoId(),
                    itemRequest.getCantidad().longValue(),
                    Long::sum
            );
        }

        for (Map.Entry<Long, Long> entrada : cantidades.entrySet()) {

            Producto producto = productoRepository
                    .findById(entrada.getKey())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Producto no encontrado"
                    ));

            if (!producto.isActivo()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Producto no disponible"
                );
            }

            if (producto.getStock() == null
                    || entrada.getValue() > producto.getStock()) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Stock insuficiente para " + producto.getNombre()
                );
            }

            if (producto.getPrecio() == null
                    || !Double.isFinite(producto.getPrecio())
                    || producto.getPrecio() < 0) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Precio de producto no valido"
                );
            }

            int cantidad = entrada.getValue().intValue();

            BigDecimal precio = BigDecimal.valueOf(
                    producto.getPrecio()
            );

            BigDecimal subtotal = precio.multiply(
                    BigDecimal.valueOf(cantidad)
            );

            PedidoItem item = new PedidoItem();

            item.setPedido(pedido);
            item.setProducto(producto);
            item.setCantidad(cantidad);
            item.setPrecioUnitario(precio.doubleValue());
            item.setSubtotal(subtotal.doubleValue());

            items.add(item);

            total = total.add(subtotal);
        }

        if (!Double.isFinite(total.doubleValue())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Total del pedido no valido"
            );
        }

        pedido.setItems(items);
        pedido.setTotal(total.doubleValue());

        return convertirADTO(pedidoRepository.save(pedido));
    }

    // ==================== CONSULTAR PEDIDO ====================

    @Transactional(readOnly = true)
    public PedidoDTO obtenerPedido(Long id) {

        Pedido pedido = buscarPedido(id);

        verificarPropietario(pedido);

        return convertirADTO(pedido);
    }

    // ==================== LISTAR PEDIDOS ====================

    @Transactional(readOnly = true)
    public List<PedidoDTO> findAll() {

        verificarAdministrador();

        return pedidoRepository.findAll()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoDTO> obtenerPedidosPorUsuario(Long usuarioId) {

        Usuario usuario = obtenerUsuarioActual();

        if (!esAdministrador()
                && !usuario.getId().equals(usuarioId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No puedes consultar pedidos de otro usuario"
            );
        }

        return pedidoRepository.findByUsuarioId(usuarioId)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoDTO> findByEstado(String estado) {

        verificarAdministrador();

        return pedidoRepository.findByEstado(estado)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    // ==================== CANCELAR PEDIDO ====================

    public PedidoDTO cancelarPedido(Long id) {

        Pedido pedido = buscarPedido(id);

        verificarPropietario(pedido);

        if (!"PENDIENTE".equalsIgnoreCase(pedido.getEstado())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Solo se pueden cancelar pedidos pendientes"
            );
        }

        pedido.setEstado("CANCELADO");

        return convertirADTO(pedidoRepository.save(pedido));
    }

    // ==================== SEGURIDAD ====================

    private Authentication obtenerAutenticacion() {

        Authentication auth = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (auth == null
                || !auth.isAuthenticated()
                || auth instanceof org.springframework.security.authentication.AnonymousAuthenticationToken) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Usuario no autenticado"
            );
        }

        return auth;
    }

    private Usuario obtenerUsuarioActual() {

        String email = obtenerAutenticacion().getName();

        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario no encontrado"
                ));
    }

    private boolean esAdministrador() {

        return obtenerAutenticacion()
                .getAuthorities()
                .stream()
                .anyMatch(authority ->
                        "ROLE_ADMIN".equals(authority.getAuthority())
                );
    }

    private void verificarAdministrador() {

        if (!esAdministrador()) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acceso exclusivo para administradores"
            );
        }
    }

    private void verificarPropietario(Pedido pedido) {

        Usuario usuario = obtenerUsuarioActual();

        if (esAdministrador()) {
            return;
        }

        if (pedido.getUsuario() == null
                || !usuario.getId().equals(
                        pedido.getUsuario().getId()
                )) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para acceder a este pedido"
            );
        }
    }

    private Pedido buscarPedido(Long id) {

        return pedidoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pedido no encontrado"
                ));
    }

    // ==================== CONVERSION DTO ====================

    private PedidoDTO convertirADTO(Pedido pedido) {

        PedidoDTO dto = new PedidoDTO();

        dto.setId(pedido.getId());
        dto.setEstado(pedido.getEstado());
        dto.setTotal(pedido.getTotal());

        if (pedido.getUsuario() != null) {

            dto.setUsuarioId(pedido.getUsuario().getId());
            dto.setUsuarioNombre(pedido.getUsuario().getNombre());
            dto.setUsuarioEmail(pedido.getUsuario().getEmail());
        }

        if (pedido.getFecha() != null) {

            try {

                dto.setFechaCreacion(
                        LocalDateTime.parse(
                                pedido.getFecha(),
                                DATE_FORMATTER
                        )
                );

            } catch (DateTimeParseException e) {

                dto.setFechaCreacion(null);
            }
        }

        if (pedido.getItems() != null) {

            dto.setItems(
                    pedido.getItems()
                            .stream()
                            .map(item -> new PedidoItemDTO(
                                    item.getId(),
                                    item.getProducto().getId(),
                                    item.getProducto().getNombre(),
                                    item.getCantidad(),
                                    item.getPrecioUnitario(),
                                    item.getSubtotal()
                            ))
                            .toList()
            );

        } else {

            dto.setItems(List.of());
        }

        return dto;
    }
}
