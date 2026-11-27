package com.donaciones.sistema_donaciones.controller;

import com.donaciones.sistema_donaciones.model.Donacion;
import com.donaciones.sistema_donaciones.repository.DonacionRepository;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/donaciones")
public class DonacionController {

  @Autowired
    private DonacionRepository repository;

    // Consulta general: GET
    @GetMapping
    public List<Donacion> obtenerTodas() {
        return repository.findAll();
    }

    // Consulta específica por ID
    @GetMapping("/{id}")
    public Optional<Donacion> obtenerPorId(@PathVariable String id) {
        return repository.findById(id);
    }

    // Registro de información
    @PostMapping
    public Donacion registrarDonacion(@Valid @RequestBody Donacion donacion) {
        return repository.save(donacion);
    }

    // Modificación de información
    @PutMapping("/{id}")
    public Donacion actualizarDonacion (@PathVariable String id, @Valid @RequestBody Donacion donacionDetalles) {
        Donacion donacion = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Donación no encontrada con id: " + id));
        
        donacion.setDonante(donacionDetalles.getDonante());
        donacion.setMonto(donacionDetalles.getMonto());
        donacion.setMoneda(donacionDetalles.getMoneda());
        donacion.setCausa(donacionDetalles.getCausa());
        donacion.setMetodo_pago(donacionDetalles.getMetodo_pago());
        donacion.setFecha(donacionDetalles.getFecha());
        
        return repository.save(donacion);
    }

    // Eliminación de información
    @DeleteMapping("/{id}")
    public String eliminarDonacion(@PathVariable String id) {
        repository.deleteById(id);
        return "Donación eliminada exitosamente con ID: " + id;
    }
    
}
