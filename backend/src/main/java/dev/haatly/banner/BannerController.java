package dev.haatly.banner;

import dev.haatly.banner.dto.BannerDtos.BannerDto;
import dev.haatly.banner.dto.BannerDtos.BannerRequest;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Banners (CMS)")
public class BannerController {
    private final BannerService banners;

    public BannerController(BannerService banners) {
        this.banners = banners;
    }

    @GetMapping("/api/catalog/banners")
    List<BannerDto> active() {
        return banners.active();
    }

    @GetMapping("/api/admin/banners")
    List<BannerDto> all() {
        return banners.all();
    }

    @PostMapping("/api/admin/banners")
    @ResponseStatus(HttpStatus.CREATED)
    BannerDto create(@Valid @RequestBody BannerRequest req) {
        return banners.create(req);
    }

    @PutMapping("/api/admin/banners/{id}")
    BannerDto update(@PathVariable Long id, @Valid @RequestBody BannerRequest req) {
        return banners.update(id, req);
    }

    @DeleteMapping("/api/admin/banners/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        banners.delete(id);
    }
}
