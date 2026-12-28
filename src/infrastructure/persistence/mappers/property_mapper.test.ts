import { Property } from "../../../domain/entities/property";
import { PropertyEntity } from "../entities/property_entity";
import { PropertyMapper } from "./property_mapper";

describe("PropertyMapper", () => {
  const makeEntity = (): PropertyEntity => {
    const entity = new PropertyEntity();
    entity.id = "1";
    entity.name = "Casa de Praia";
    entity.description = "Casa com vista para o mar";
    entity.maxGuests = 6;
    entity.basePricePerNight = 200;
    return entity;
  };

  it("deve converter PropertyEntity em Property corretamente", () => {
    const property = PropertyMapper.toDomain(makeEntity());

    expect(property).toBeInstanceOf(Property);
    expect(property.getId()).toBe("1");
    expect(property.getName()).toBe("Casa de Praia");
    expect(property.getDescription()).toBe("Casa com vista para o mar");
    expect(property.getMaxGuests()).toBe(6);
    expect(property.getBasePricePerNight()).toBe(200);
  });

  it("deve lançar erro de validação ao faltar campos obrigatórios no PropertyEntity", () => {
    const cases: [keyof PropertyEntity, string][] = [
      ["name", "O nome é obrigatório"],
      ["maxGuests", "O número máximo de hóspedes deve ser maior que zero"],
      ["basePricePerNight", "O preço base por noite deve ser maior que zero."],
    ];

    for (const [field, message] of cases) {
      const entity = makeEntity();
      delete (entity as Partial<PropertyEntity>)[field];

      expect(() => PropertyMapper.toDomain(entity)).toThrow(message);
    }
  });

  it("deve converter Property para PropertyEntity corretamente", () => {
    const property = new Property(
      "1",
      "Casa de Praia",
      "Casa com vista para o mar",
      6,
      200
    );

    const entity = PropertyMapper.toPersistence(property);

    expect(entity).toBeInstanceOf(PropertyEntity);
    expect(entity).toEqual(makeEntity());
  });
});
