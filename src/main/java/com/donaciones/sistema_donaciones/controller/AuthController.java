package com.donaciones.sistema_donaciones.controller;

import com.donaciones.sistema_donaciones.model.Usuario;
import com.donaciones.sistema_donaciones.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    private final BCryptPasswordEncoder codificador = new BCryptPasswordEncoder();

    @PostMapping("/registro")
    public ResponseEntity<?> registrarUsuario(@RequestBody Usuario usuario) {
        if (estaVacio(usuario.getNombre()) || estaVacio(usuario.getCorreo()) || estaVacio(usuario.getContrasenia())) {
            return error(HttpStatus.BAD_REQUEST, "Nombre, correo y contraseña son obligatorios");
        }

        String correo = usuario.getCorreo().trim().toLowerCase();
        if (!correo.contains("@")) {
            return error(HttpStatus.BAD_REQUEST, "El correo no es válido");
        }
        if (usuario.getContrasenia().length() < 6) {
            return error(HttpStatus.BAD_REQUEST, "La contraseña debe tener al menos 6 caracteres");
        }
        if (usuarioRepository.existsByCorreo(correo)) {
            return error(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }

        usuario.setId(null);
        usuario.setNombre(usuario.getNombre().trim());
        usuario.setCorreo(correo);
        usuario.setContrasenia(codificador.encode(usuario.getContrasenia()));

        Usuario guardado = usuarioRepository.save(usuario);
        guardado.setContrasenia(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(@RequestBody Usuario datos) {
        if (estaVacio(datos.getCorreo()) || estaVacio(datos.getContrasenia())) {
            return error(HttpStatus.BAD_REQUEST, "Correo y contraseña son obligatorios");
        }

        Optional<Usuario> encontrado = usuarioRepository.findByCorreo(datos.getCorreo().trim().toLowerCase());
        if (encontrado.isEmpty()
                || !codificador.matches(datos.getContrasenia(), encontrado.get().getContrasenia())) {
            return error(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
        }

        Usuario usuario = encontrado.get();
        usuario.setContrasenia(null);
        return ResponseEntity.ok(usuario);
    }

    private boolean estaVacio(String texto) {
        return texto == null || texto.trim().isEmpty();
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus estado, String mensaje) {
        return ResponseEntity.status(estado).body(Map.of("mensaje", mensaje));
    }

    @GetMapping("/usuarios")
public List<Usuario> obtenerUsuarios() {
    List<Usuario> usuarios = usuarioRepository.findAll();
    usuarios.forEach(usuario -> usuario.setContrasenia(null));
    return usuarios;
}
}
