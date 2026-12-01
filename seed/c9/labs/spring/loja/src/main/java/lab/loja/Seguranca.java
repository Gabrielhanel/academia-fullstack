package lab.loja;

import org.springframework.context.annotation.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration @EnableMethodSecurity
public class Seguranca {
    @Bean SecurityFilterChain cadeia(HttpSecurity http) throws Exception {
        return http.csrf((c) -> c.disable())      // API sem sessão e sem cookies de autenticação
            .authorizeHttpRequests((a) -> a.requestMatchers("/publico/**", "/actuator/health").permitAll().requestMatchers("/admin/**").hasRole("ADMIN").anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults()).build();
    }
    @Bean PasswordEncoder codificador() { return new BCryptPasswordEncoder(10); }
    @Bean UserDetailsService usuarios(PasswordEncoder e) {
        return new InMemoryUserDetailsManager(User.withUsername("ana").password(e.encode("senha-ana")).roles("USER").build(), User.withUsername("admin").password(e.encode("senha-admin")).roles("ADMIN", "USER").build());
    }
}
