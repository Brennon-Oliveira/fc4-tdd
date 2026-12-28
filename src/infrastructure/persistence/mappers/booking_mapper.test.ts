import { Booking } from "../../../domain/entities/booking";
import { Property } from "../../../domain/entities/property";
import { User } from "../../../domain/entities/user";
import { DateRange } from "../../../domain/value_objects/date_range";
import { BookingEntity } from "../entities/booking_entity";
import { PropertyEntity } from "../entities/property_entity";
import { UserEntity } from "../entities/user_entity";
import { BookingMapper } from "./booking_mapper";

describe("BookingMapper", () => {
  const startDate = new Date("2024-12-20");
  const endDate = new Date("2024-12-25");

  const makeEntity = (): BookingEntity => {
    const property = new PropertyEntity();
    property.id = "1";
    property.name = "Casa de Praia";
    property.description = "Casa com vista para o mar";
    property.maxGuests = 6;
    property.basePricePerNight = 200;

    const guest = new UserEntity();
    guest.id = "1";
    guest.name = "John Doe";

    const entity = new BookingEntity();
    entity.id = "1";
    entity.property = property;
    entity.guest = guest;
    entity.startDate = startDate;
    entity.endDate = endDate;
    entity.guestCount = 2;
    entity.totalPrice = 500;
    entity.status = "CANCELLED";
    return entity;
  };

  it("deve converter BookingEntity em Booking corretamente", () => {
    const booking = BookingMapper.toDomain(makeEntity());

    expect(booking).toBeInstanceOf(Booking);
    expect(booking.getId()).toBe("1");
    expect(booking.getProperty().getId()).toBe("1");
    expect(booking.getGuest().getId()).toBe("1");
    expect(booking.getDateRange().getStartDate()).toEqual(startDate);
    expect(booking.getDateRange().getEndDate()).toEqual(endDate);
    expect(booking.getGuestCount()).toBe(2);
    expect(booking.getTotalPrice()).toBe(500);
    expect(booking.getStatus()).toBe("CANCELLED");
  });

  it("deve lançar erro de validação ao faltar campos obrigatórios no BookingEntity", () => {
    const cases: [keyof BookingEntity, string][] = [
      ["property", "A propriedade é obrigatória."],
      ["guest", "O hóspede é obrigatório."],
      ["startDate", "A data de início é obrigatória."],
      ["endDate", "A data de término é obrigatória."],
      ["guestCount", "O número de hóspedes é obrigatório."],
    ];

    for (const [field, message] of cases) {
      const entity = makeEntity();
      delete (entity as Partial<BookingEntity>)[field];

      expect(() => BookingMapper.toDomain(entity)).toThrow(message);
    }
  });

  it("deve converter Booking para BookingEntity corretamente", () => {
    const property = new Property(
      "1",
      "Casa de Praia",
      "Casa com vista para o mar",
      6,
      200
    );
    const guest = new User("1", "John Doe");
    const booking = new Booking(
      "1",
      property,
      guest,
      new DateRange(startDate, endDate),
      2
    );

    const entity = BookingMapper.toPersistence(booking);

    expect(entity).toBeInstanceOf(BookingEntity);
    expect(entity).toEqual({
      ...makeEntity(),
      totalPrice: 1000,
      status: "CONFIRMED",
    });
  });
});
