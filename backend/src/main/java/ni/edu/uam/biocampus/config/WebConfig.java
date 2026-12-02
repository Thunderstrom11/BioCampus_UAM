package ni.edu.uam.biocampus.config;

import ni.edu.uam.biocampus.security.AuthInterceptor;
import ni.edu.uam.biocampus.service.ArchivoService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final String origenes;
    private final AuthInterceptor authInterceptor;
    private final ArchivoService archivos;

    public WebConfig(@Value("${biocampus.cors.origins:http://localhost:5173}") String origenes,
                     AuthInterceptor authInterceptor,
                     ArchivoService archivos) {
        this.origenes = origenes;
        this.authInterceptor = authInterceptor;
        this.archivos = archivos;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOriginPatterns(origenes.split("\\s*,\\s*"))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .maxAge(3600);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns("/api/publico/**", "/api/salud", "/api/auth/login");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("classpath:/static/uploads/", archivos.raiz().toUri().toString());
    }
}
