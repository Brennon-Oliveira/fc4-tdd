# Sistema de reservas de propriedades

Desafio técnico de TDD feito sobre o repositório [devfullcycle/fc4-tdd](https://github.com/devfullcycle/fc4-tdd). As regras de negócio estão em [project.md](project.md).

## Requisitos

Node.js com npm. Testado com Node 24.

## Como executar

```bash
npm ci
npm test
```

O projeto não tem um servidor para subir. Os endpoints são exercitados pelos testes E2E, com SQLite em memória, então não há banco para configurar.

Para rodar um arquivo específico:

```bash
npm test -- property_controller_e2e
```

## Endpoints criados

`POST /users`

```json
{ "name": "John Doe" }
```

`POST /properties`

```json
{
  "name": "Casa de Praia",
  "description": "Casa com vista para o mar",
  "maxGuests": 6,
  "basePricePerNight": 200
}
```

Os dois respondem 201 quando criam o registro e 400 com o campo `message` quando a validação falha.

## Testes do desafio

| Arquivo | O que cobre |
| --- | --- |
| `src/infrastructure/persistence/mappers/property_mapper.test.ts` | conversão entre `PropertyEntity` e `Property` |
| `src/infrastructure/persistence/mappers/booking_mapper.test.ts` | conversão entre `BookingEntity` e `Booking` |
| `src/infrastructure/web/user_controller_e2e.test.ts` | criação de usuário |
| `src/infrastructure/web/property_controller_e2e.test.ts` | criação de propriedade |
| `src/domain/cancelation/refund_rule_factory.test.ts` | escolha da política de reembolso |
| `src/application/services/booking_service.test.ts` | cancelamento de reserva inexistente |
