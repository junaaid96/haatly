package dev.haatly.user;

import dev.haatly.order.dto.OrderDtos.*;
import dev.haatly.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@Tag(name = "Addresses")
public class AddressController {
    private final AddressService addresses;

    public AddressController(AddressService addresses) {
        this.addresses = addresses;
    }

    @GetMapping
    List<AddressDto> addresses(Authentication a) {
        return addresses.list(CurrentUser.require(a));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    AddressDto createAddress(Authentication a, @Valid @RequestBody AddressRequest req) {
        return addresses.create(CurrentUser.require(a), req);
    }

    @PutMapping("/{id}")
    AddressDto updateAddress(Authentication a, @PathVariable Long id, @Valid @RequestBody AddressRequest req) {
        return addresses.update(CurrentUser.require(a), id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteAddress(Authentication a, @PathVariable Long id) {
        addresses.delete(CurrentUser.require(a), id);
    }
}
