package com.luminescent.controller;

import com.luminescent.entity.User;
import com.luminescent.repository.UserRepository;
import com.luminescent.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String email = body.get("email");
        String password = body.get("password");

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User already exists"));
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setTotalScore(0);
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId());
        
        Map<String, Object> res = new HashMap<>();
        res.put("token", token);
        res.put("user", Map.of("id", user.getId(), "name", user.getName(), "email", user.getEmail()));
        
        return ResponseEntity.status(201).body(res);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        Optional<User> optUser = userRepository.findByEmail(email);
        if (optUser.isEmpty() || !passwordEncoder.matches(password, optUser.get().getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid credentials"));
        }

        User user = optUser.get();
        String token = jwtUtil.generateToken(user.getId());

        Map<String, Object> res = new HashMap<>();
        res.put("token", token);
        res.put("user", Map.of("id", user.getId(), "name", user.getName(), "email", user.getEmail()));
        return ResponseEntity.ok(res);
    }
}
