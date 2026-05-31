package com.ghostcoach.backend.controller;

import com.ghostcoach.backend.model.User;
import com.ghostcoach.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173") // Allows your React app to connect
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        // Check if user already exists
        if (userRepository.findByFullName(user.getFullName()).isPresent()) {
            return ResponseEntity.badRequest().body("User already exists. Please log in.");
        }

        // Save the new user to the database
        User savedUser = userRepository.save(user);

        // Return the saved user (React can store the user.id in localStorage for
        // session handling)
        return ResponseEntity.ok(savedUser);
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User loginRequest) {
        Optional<User> existingUser = userRepository.findByFullName(loginRequest.getFullName());

        // Basic validation check
        if (existingUser.isPresent() && existingUser.get().getPasswordHash().equals(loginRequest.getPasswordHash())) {
            return ResponseEntity.ok(existingUser.get());
        }

        return ResponseEntity.status(401).body("Invalid credentials");
    }
}