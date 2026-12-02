package dev.haatly.banner;

import dev.haatly.banner.dto.BannerDtos.BannerDto;
import dev.haatly.banner.dto.BannerDtos.BannerRequest;
import dev.haatly.common.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BannerService {
    private final BannerRepository banners;

    public BannerService(BannerRepository banners) {
        this.banners = banners;
    }

    @Transactional(readOnly = true)
    public List<BannerDto> active() {
        return banners.findByActiveTrueOrderBySortOrderAscIdAsc().stream().map(BannerService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<BannerDto> all() {
        return banners.findAllByOrderBySortOrderAscIdAsc().stream().map(BannerService::toDto).toList();
    }

    public BannerDto create(BannerRequest req) {
        var banner = new Banner();
        apply(banner, req);
        return toDto(banners.save(banner));
    }

    public BannerDto update(Long id, BannerRequest req) {
        var banner = banners.findById(id).orElseThrow(() -> ApiException.notFound("Banner"));
        apply(banner, req);
        return toDto(banner);
    }

    public void delete(Long id) {
        if (!banners.existsById(id)) throw ApiException.notFound("Banner");
        banners.deleteById(id);
    }

    private static void apply(Banner b, BannerRequest req) {
        b.setTitle(req.title().trim());
        b.setSubtitle(req.subtitle());
        b.setCtaLabel(req.ctaLabel().trim());
        b.setCtaLink(req.ctaLink().trim());
        b.setAccent(req.accent() == null ? "#ea580c" : req.accent());
        b.setEmoji(req.emoji());
        b.setActive(req.active());
        b.setSortOrder(req.sortOrder());
    }

    static BannerDto toDto(Banner b) {
        return new BannerDto(b.getId(), b.getTitle(), b.getSubtitle(), b.getCtaLabel(), b.getCtaLink(), b.getAccent(),
                b.getEmoji(), b.isActive(), b.getSortOrder());
    }
}
