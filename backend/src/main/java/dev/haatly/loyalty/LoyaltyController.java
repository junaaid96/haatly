package dev.haatly.loyalty;

import dev.haatly.loyalty.dto.LoyaltyDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loyalty")
@Tag(name = "Loyalty")
public class LoyaltyController {
    private final LoyaltyService loyalty;

    public LoyaltyController(LoyaltyService loyalty) {
        this.loyalty = loyalty;
    }

    @GetMapping
    LoyaltyDto loyalty(Authentication a) {
        return loyalty.summary(CurrentUser.require(a));
    }
}
