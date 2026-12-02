package dev.haatly.user;

import dev.haatly.common.ApiException;
import dev.haatly.order.dto.OrderDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AddressService {
    private final AddressRepository addresses;
    private final UserRepository users;
    private final UserMapper mapper;

    public AddressService(AddressRepository addresses, UserRepository users, UserMapper mapper) {
        this.addresses = addresses;
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<AddressDto> list(Long userId) {
        return addresses.findByUserIdOrderByDefaultAddressDescIdAsc(userId).stream().map(mapper::address).toList();
    }

    public AddressDto create(Long userId, AddressRequest req) {
        var a = new Address();
        a.setUser(users.getReferenceById(userId));
        apply(a, req);
        var existing = addresses.findByUserIdOrderByDefaultAddressDescIdAsc(userId);
        if (existing.isEmpty() || req.makeDefault()) {
            existing.forEach(e -> e.setDefaultAddress(false));
            a.setDefaultAddress(true);
        }
        return mapper.address(addresses.save(a));
    }

    public AddressDto update(Long userId, Long id, AddressRequest req) {
        var a = require(userId, id);
        apply(a, req);
        if (req.makeDefault()) {
            addresses.findByUserIdOrderByDefaultAddressDescIdAsc(userId).forEach(e -> e.setDefaultAddress(false));
            a.setDefaultAddress(true);
        }
        return mapper.address(a);
    }

    public void delete(Long userId, Long id) {
        addresses.delete(require(userId, id));
    }

    public Address require(Long userId, Long id) {
        return addresses.findByIdAndUserId(id, userId).orElseThrow(() -> ApiException.notFound("Address"));
    }

    private static void apply(Address a, AddressRequest r) {
        a.setLabel(r.label() == null || r.label().isBlank() ? "Home" : r.label());
        a.setFullName(r.fullName());
        a.setPhone(r.phone());
        a.setLine1(r.line1());
        a.setLine2(r.line2());
        a.setCity(r.city());
        a.setState(r.state());
        a.setPostalCode(r.postalCode());
        a.setCountry(r.country());
    }
}
