package dev.haatly.media;

import dev.haatly.common.ApiException;
import dev.haatly.config.AppProperties;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/** Stores product images on local disk and serves them under /media. */
@Service
public class MediaService {
    private static final Map<String, String> ALLOWED = Map.of("image/png", "png", "image/jpeg", "jpg",
            "image/webp", "webp", "image/svg+xml", "svg", "image/gif", "gif");
    private final Path root;
    private final String baseUrl;

    public MediaService(AppProperties props) {
        this.root = Path.of(props.media().dir()).toAbsolutePath().normalize();
        this.baseUrl = props.media().publicBaseUrl().replaceAll("/$", "");
    }

    public String store(MultipartFile file) {
        var ext = ALLOWED.get(String.valueOf(file.getContentType()).toLowerCase(Locale.ROOT));
        if (ext == null) throw ApiException.badRequest("Only PNG, JPEG, WEBP, GIF or SVG images are allowed");
        var name = "uploads/" + UUID.randomUUID() + "." + ext;
        try {
            var target = root.resolve(name);
            Files.createDirectories(target.getParent());
            file.transferTo(target);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return baseUrl + "/" + name;
    }

    public String writeText(String relative, String content) {
        try {
            var target = root.resolve(relative).normalize();
            if (!target.startsWith(root)) throw ApiException.badRequest("Invalid path");
            Files.createDirectories(target.getParent());
            Files.writeString(target, content, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return baseUrl + "/" + relative;
    }
}
