package com.aledhemtek.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    public SecurityConfig(JwtUtil jwtUtil, UserDetailsService userDetailsService) {
        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Permit OPTIONS calls for CORS preflight
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Public endpoints
                        // Images publiques AVANT les règles admin générales
                        .requestMatchers("/api/admin/uploads/tasks/**").permitAll()
                        .requestMatchers("/api/tasks/uploads/**").permitAll()
                        .requestMatchers(
                                "/favicon.ico",
                                "/api/register",
                                "/api/login",
                                "/api/admin/create-admin",
                                "/api/salaries/create-salarie",
                                "/api/salaries/get-all",
                                "/api/clients/save-client",
                                "/api/salaries/uploads/resumes/**",
                                "/api/services/get-all"
                                /*"/api/salaries/approve",
                                "/api/salaries/reject/**"*/

                        ).permitAll()

                        // Admin endpoints (après les uploads)


                        .requestMatchers("/uploads/services/**").permitAll()

                        .requestMatchers(HttpMethod.POST, "/api/reservations/**").hasRole("CLIENT")


                        .requestMatchers(HttpMethod.GET, "/api/reservations/**").hasAnyRole("CLIENT", "ADMIN")


                        .requestMatchers("/api/services/**").permitAll()
                        .requestMatchers("/api/categories/**").permitAll()
                        .requestMatchers("/api/tasks/**").permitAll()
                        .requestMatchers("/api/materials/**").permitAll()
                        .requestMatchers("/api/rates/**").permitAll()


                        // Admin endpoints

                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        // Client endpoints
                        .requestMatchers("/api/clients/**").hasRole("CLIENT")
                        // Salarie endpoints except create
                        .requestMatchers("/api/salaries/create-salarie").permitAll()

                        // Allow admins to manage salaries (approve/reject/delete)
                        .requestMatchers(HttpMethod.PUT, "/api/salaries/approve").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/salaries/reject/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/salaries/delete/**").hasRole("ADMIN")
                        .requestMatchers("/api/salaries/get-all").hasRole("ADMIN")
                        .requestMatchers("/api/salaries/free").hasRole("ADMIN")
                        //.requestMatchers("/api/salaries/**").hasRole("SALARIE")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(new JwtAuthenticationFilter(jwtUtil, userDetailsService),
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:4200")); // allow Angular
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

}