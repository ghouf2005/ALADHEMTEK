package com.aledhemtek;

import com.aledhemtek.model.Role;
import com.aledhemtek.model.User;
import com.aledhemtek.repositories.RoleRepository;
import com.aledhemtek.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.ArrayList;
import java.util.List;

@SpringBootApplication
public class AledhemtekApplication implements CommandLineRunner {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    public static void main(String[] args) {
        SpringApplication.run(AledhemtekApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed roles
        if (roleRepository.findByName("ADMIN").isEmpty()) {
            roleRepository.save(new Role(null, "ADMIN"));
        }
        if (roleRepository.findByName("CLIENT").isEmpty()) {
            roleRepository.save(new Role(null, "CLIENT"));
        }
        if (roleRepository.findByName("CONSULTANT").isEmpty()) {
            roleRepository.save(new Role(null, "CONSULTANT"));
        }

        // Seed admin user
        if (userRepository.findByEmail("admin@aledhemtek.com").isEmpty()) {
            Role adminRole = roleRepository.findByName("ADMIN").get();
            User admin = new User();
            admin.setEmail("admin@aledhemtek.com");
            admin.setFirstName("Admin");
            admin.setLastName("User");
            admin.setPassword(new BCryptPasswordEncoder().encode("admin"));
            List<Role> roles = new ArrayList<>();
            roles.add(adminRole);
            admin.setRoles(roles);
            userRepository.save(admin);
        }
    }
}