import express from "express";
import request from "supertest";
import { DataSource } from "typeorm";
import { PropertyService } from "../../application/services/property_service";
import { BookingEntity } from "../persistence/entities/booking_entity";
import { PropertyEntity } from "../persistence/entities/property_entity";
import { UserEntity } from "../persistence/entities/user_entity";
import { TypeORMPropertyRepository } from "../repositories/typeorm_property_repository";
import { PropertyController } from "./property_controller";

const app = express();
app.use(express.json());

let dataSource: DataSource;

beforeAll(async () => {
  dataSource = new DataSource({
    type: "sqlite",
    database: ":memory:",
    dropSchema: true,
    entities: [BookingEntity, PropertyEntity, UserEntity],
    synchronize: true,
    logging: false,
  });

  await dataSource.initialize();

  const propertyRepository = new TypeORMPropertyRepository(
    dataSource.getRepository(PropertyEntity)
  );
  const propertyController = new PropertyController(
    new PropertyService(propertyRepository)
  );

  app.post("/properties", (req, res, next) => {
    propertyController.createProperty(req, res).catch((err) => next(err));
  });
});

afterAll(async () => {
  await dataSource.destroy();
});

describe("PropertyController", () => {
  const body = {
    name: "Casa de Praia",
    description: "Casa com vista para o mar",
    maxGuests: 6,
    basePricePerNight: 200,
  };

  it("deve criar uma propriedade com sucesso", async () => {
    const response = await request(app).post("/properties").send(body);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Property created successfully");
    expect(response.body.property).toMatchObject(body);

    const savedProperty = await dataSource
      .getRepository(PropertyEntity)
      .findOneBy({ id: response.body.property.id });
    expect(savedProperty?.name).toBe("Casa de Praia");
  });

  it("deve retornar erro com código 400 e mensagem 'O nome da propriedade é obrigatório.' ao enviar um nome vazio", async () => {
    const response = await request(app)
      .post("/properties")
      .send({ ...body, name: "" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("O nome da propriedade é obrigatório.");
  });

  it("deve retornar erro com código 400 e mensagem 'A capacidade máxima deve ser maior que zero.' ao enviar maxGuests igual a zero ou negativo", async () => {
    for (const maxGuests of [0, -1]) {
      const response = await request(app)
        .post("/properties")
        .send({ ...body, maxGuests });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "A capacidade máxima deve ser maior que zero."
      );
    }
  });

  it("deve retornar erro com código 400 e mensagem 'O preço base por noite é obrigatório.' ao enviar basePricePerNight ausente", async () => {
    const { basePricePerNight, ...bodyWithoutPrice } = body;

    const response = await request(app)
      .post("/properties")
      .send(bodyWithoutPrice);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("O preço base por noite é obrigatório.");
  });
});
