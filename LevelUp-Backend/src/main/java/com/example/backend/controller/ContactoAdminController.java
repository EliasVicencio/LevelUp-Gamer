package com.example.backend.controller;

import com.example.backend.model.Contacto;
import com.example.backend.service.ContactoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/admin/contactos")
@CrossOrigin(origins = "http://localhost:3000")
@Tag(name = "Admin Contactos", description = "Endpoints para gestión de contactos (Administrador)")
public class ContactoAdminController {
    
    @Autowired
    private ContactoService contactoService;
    
    // Obtener todos los contactos con paginación (para admin)
    @GetMapping
    @Operation(summary = "Obtener todos los contactos", description = "Obtiene la lista completa de contactos para administración")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Lista de contactos obtenida exitosamente"),
        @ApiResponse(responseCode = "401", description = "No autorizado")
    })
    public ResponseEntity<List<Contacto>> getAllContactos() {
        List<Contacto> contactos = contactoService.findAll();
        return ResponseEntity.ok(contactos);
    }
    
    // Obtener contactos recientes
    @GetMapping("/recientes")
    @Operation(summary = "Obtener contactos recientes", description = "Obtiene los contactos más recientes")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Contactos recientes obtenidos exitosamente"),
        @ApiResponse(responseCode = "401", description = "No autorizado")
    })
    public ResponseEntity<List<Contacto>> getContactosRecientes() {
        List<Contacto> contactos = contactoService.findContactosRecientes();
        return ResponseEntity.ok(contactos);
    }
    
    // Obtener estadísticas detalladas
    @GetMapping("/dashboard/estadisticas")
    @Operation(summary = "Obtener estadísticas de contactos", description = "Obtiene estadísticas detalladas para el dashboard de administración")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Estadísticas obtenidas exitosamente"),
        @ApiResponse(responseCode = "401", description = "No autorizado")
    })
    public ResponseEntity<ContactoService.ContactoStats> getEstadisticasDashboard() {
        ContactoService.ContactoStats stats = contactoService.getEstadisticas();
        return ResponseEntity.ok(stats);
    }
}