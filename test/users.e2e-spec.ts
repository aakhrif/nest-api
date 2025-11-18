import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

interface UserResponse {
  id: number;
  name: string;
  email: string;
}

describe('UsersController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/users (POST)', async () => {
    const res = await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Alice',
        email: 'alice@test.com',
        password: 'secret123',
      })
      .expect(201);

    const body = res.body as UserResponse;
    expect(body.id).toBeDefined();
    expect(body.email).toBe('alice@test.com');
  });

  it('/users (GET)', async () => {
    const res = await request(app.getHttpServer()).get('/users').expect(200);

    const body = res.body as UserResponse[];
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

  it('/users/:id (GET)', async () => {
    // zuerst einen User erstellen
    const createRes = await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Bob',
        email: 'bob@test.com',
        password: 'secret123',
      })
      .expect(201);

    const created = createRes.body as UserResponse;

    const res = await request(app.getHttpServer()).get(`/users/${created.id}`).expect(200);

    const body = res.body as UserResponse;
    expect(body.id).toBe(created.id);
    expect(body.email).toBe('bob@test.com');
  });

  it('/users/:id (DELETE)', async () => {
    // zuerst einen User erstellen
    const createRes = await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Charlie',
        email: 'charlie@test.com',
        password: 'secret123',
      })
      .expect(201);

    const created = createRes.body as UserResponse;

    await request(app.getHttpServer()).delete(`/users/${created.id}`).expect(200);

    // prüfen, dass User nicht mehr existiert
    await request(app.getHttpServer()).get(`/users/${created.id}`).expect(404);
  });
});
