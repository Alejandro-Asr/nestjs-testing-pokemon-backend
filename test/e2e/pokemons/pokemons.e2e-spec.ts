import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../../src/app.module';
import { Pokemon } from 'src/pokemons/entities/pokemon.entity';
import { UpdatePokemonDto } from '../../../src/pokemons/dto/update-pokemon.dto';

describe('Pokemons (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  it('/ (POST) - with no body', async () => {
    //return request(app.getHttpServer()).post('/pokemons').expect(400);
    const response = await request(app.getHttpServer()).post('/pokemons');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const messageArray = response.body.message ?? [];

    expect(response.statusCode).toBe(400);

    expect(messageArray).toContain('name must be a string');
    expect(messageArray).toContain('name should not be empty');
    expect(messageArray).toContain('type must be a string');
    expect(messageArray).toContain('type should not be empty');
  });

  it('/ (POST) - with valid body', async () => {
    const response = await request(app.getHttpServer()).post('/pokemons').send({
      name: 'Pikachu',
      type: 'Electric',
    });

    expect(response.statusCode).toBe(201);

    expect(response.body).toEqual({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(Number),
      name: 'Pikachu',
      type: 'Electric',
      hp: 0,
      sprites: [],
    });
  });

  it('/pokemons (GET) sould return paginated list of pokemons', async () => {
    const response = await request(app.getHttpServer()).get('/pokemons').query({
      limit: 5,
      page: 1,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body).toHaveLength(5);
    (response.body as Pokemon[]).forEach((pokemon) => {
      expect(pokemon).toHaveProperty('id');
      expect(pokemon).toHaveProperty('name');
      expect(pokemon).toHaveProperty('type');
      expect(pokemon).toHaveProperty('hp');
      expect(pokemon).toHaveProperty('sprites');
    });
  });

  it('/pokemons/:id (GET) sould return Pokemon by ID', async () => {
    const id = 1;
    const response = await request(app.getHttpServer()).get(`/pokemons/${id}`);
    const pokemon = response.body as Pokemon;

    expect(response.statusCode).toBe(200);
    expect(pokemon).toEqual({
      id: 1,
      name: 'bulbasaur',
      type: 'grass',
      hp: 45,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
      ],
    });
  });

  it('/pokemons/:id (GET) sould return not found', async () => {
    const id = 4_000_000;
    const response = await request(app.getHttpServer()).get(`/pokemons/${id}`);

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      statusCode: 404,
      message: `Pokemon with id ${id} not found`,
      error: 'Not Found',
    });
  });

  it('/pokemons/:id (PATCH) sould update pokemon', async () => {
    const id = 1;
    const dto = { name: 'Bulbasaur Updated', type: 'grassUpdated' };

    const pokemonResponse = await request(app.getHttpServer()).get(
      `/pokemons/${id}`,
    );
    const bulbasaur = pokemonResponse.body as Pokemon;

    const response = await request(app.getHttpServer())
      .patch(`/pokemons/${id}`)
      .send(dto);
    const updatePokemon = response.body as Pokemon;

    expect(response.statusCode).toBe(200);
    expect(bulbasaur.id).toEqual(updatePokemon.id);
    expect(bulbasaur.hp).toEqual(updatePokemon.hp);
    expect(bulbasaur.sprites).toEqual(updatePokemon.sprites);
    expect(updatePokemon.name).toEqual(dto.name);
    expect(updatePokemon.type).toEqual(dto.type);
  });

  it('/pokemons/:id (PATCH) throw an 404', async () => {
    const id = 4_000_000;

    const response = await request(app.getHttpServer())
      .patch(`/pokemons/${id}`)
      .send({
        name: 'Bulbasaur Updated',
        type: 'grassUpdated',
      } as UpdatePokemonDto);

    expect(response.statusCode).toBe(404);
  });

  it('/pokemons/:id (DELETE) sould delete pokemon', async () => {
    const id = 1;
    const pokemonResponse = await request(app.getHttpServer()).get(
      `/pokemons/${id}`,
    );
    const pokemon = pokemonResponse.body as Pokemon;

    const response = await request(app.getHttpServer()).delete(
      `/pokemons/${id}`,
    );

    expect(response.statusCode).toBe(200);
    expect(response.text).toEqual(`Pokemon with name ${pokemon.name} removed`);
  });

  it('/pokemons/:id (DELETE) throw an 404', async () => {
    const id = 4_000_000;
    const response = await request(app.getHttpServer()).delete(
      `/pokemons/${id}`,
    );

    expect(response.statusCode).toBe(404);
  });
});
