import express from "express";
import request from "supertest";
import { DataSource } from "typeorm";
import { UserService } from "../../application/services/user_service";
import { UserEntity } from "../persistence/entities/user_entity";
import { TypeORMUserRepository } from "../repositories/typeorm_user_repository";
import { UserController } from "./user_controller";

const app = express();
app.use(express.json());

let dataSource: DataSource;

beforeAll(async () => {
  dataSource = new DataSource({
    type: "sqlite",
    database: ":memory:",
    dropSchema: true,
    entities: [UserEntity],
    synchronize: true,
    logging: false,
  });

  await dataSource.initialize();

  const userRepository = new TypeORMUserRepository(
    dataSource.getRepository(UserEntity)
  );
  const userController = new UserController(new UserService(userRepository));

  app.post("/users", (req, res, next) => {
    userController.createUser(req, res).catch((err) => next(err));
  });
});

afterAll(async () => {
  await dataSource.destroy();
});

describe("UserController", () => {
  it("deve criar um usuário com sucesso", async () => {
    const response = await request(app)
      .post("/users")
      .send({ name: "John Doe" });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User created successfully");
    expect(response.body.user.name).toBe("John Doe");

    const savedUser = await dataSource
      .getRepository(UserEntity)
      .findOneBy({ id: response.body.user.id });
    expect(savedUser?.name).toBe("John Doe");
  });

  it("deve retornar erro com código 400 e mensagem 'O campo nome é obrigatório.' ao enviar um nome vazio", async () => {
    const response = await request(app).post("/users").send({ name: "" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("O campo nome é obrigatório.");
  });
});
