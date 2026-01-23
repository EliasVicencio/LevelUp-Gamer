package com.example.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.backend.model.Administrador;
import com.example.backend.repository.AdministradorRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Service
@Tag(name = "Administrador Service", description = "Servicio para la gestión de administradores")
public class AdministradorService {
    @Autowired
    private AdministradorRepository administradorRepository;

    @Operation(summary = "Listar administradores", description = "Obtiene la lista de todos los administradores")
    public List<Administrador>listarAdministradores() {
        return administradorRepository.findAll();
    }

    @Operation(summary = "Agregar administrador", description = "Crea un nuevo administrador")
    public Administrador AgregarAdmin(Administrador administrador) {
        return administradorRepository.save(administrador);
    }

    @Operation(summary = "Actualizar administrador", description = "Actualiza los datos de un administrador existente")
    public Administrador actualizarAdmin(Administrador administrador) {
        return administradorRepository.save(administrador);
    }

    @Operation(summary = "Eliminar administrador", description = "Elimina un administrador por su ID")
    public void eliminarAdminPorId(Long id) {
        administradorRepository.deleteById(id);
    }
}  