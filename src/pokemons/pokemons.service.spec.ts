import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsService } from './pokemons.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';

describe('PokemonsService', () => {
  let service: PokemonsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PokemonsService],
    }).compile();

    service = module.get<PokemonsService>(PokemonsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a pokemon', async () => {
    const data = { name: 'Pikachu', type: 'Electric' };
    const result = await service.create(data);

    expect(result).toEqual({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(Number),
      name: 'Pikachu',
      type: 'Electric',
      hp: 0,
      sprites: [],
    });
  });

  it('should throw an error if Pokemon exists', async () => {
    const data = { name: 'Pikachu', type: 'Electric' };
    await service.create(data);

    try {
      await service.create(data);
      // Esto no deberia pasar
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(error.message).toBe(
        `Pokemon with name ${data.name} already exists`,
      );
    }
  });

  it('should return if exists', async () => {
    const id = 4;
    const result = await service.findOne(id);
    // expect(result).toHaveProperty('id', id);
    // expect(result).toHaveProperty('name', 'charmander');
    expect(result).toEqual({
      id: 4,
      name: 'charmander',
      type: 'fire',
      hp: 39,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/4.png',
      ],
    });
  });

  it('should return 404 if not exists', async () => {
    const id = 400_000;

    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    await expect(service.findOne(id)).rejects.toThrow(
      `Pokemon with id ${id} not found`,
    );
  });

  it('should return pokemon from cache if exists', async () => {
    const cacheSpy = jest.spyOn(service.pokemonsCache, 'get');
    const id = 1;

    await service.findOne(id);
    await service.findOne(id);

    expect(cacheSpy).toHaveBeenCalledTimes(1);
  });

  it('shoult check properties of the pokemons', async () => {
    const id = 4;
    const pokemons = await service.findOne(id);

    expect(pokemons).toHaveProperty('id');
    expect(pokemons).toHaveProperty('name');
    expect(pokemons).toEqual(
      expect.objectContaining({
        id: id,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        hp: expect.any(Number),
      }),
    );
  });

  it('shoult find all pokemons and chache them', async () => {
    const pokemons = await service.findAll({ limit: 10, page: 1 });

    expect(pokemons).toBeInstanceOf(Array);
    expect(pokemons.length).toBe(10);

    // limit - page
    expect(service.paginatedPokemonsCache.has('10-1')).toBeTruthy();
    expect(service.paginatedPokemonsCache.get('10-1')).toBe(pokemons);
  });

  it('shoult return pokemons from cache', async () => {
    const cacheSpy = jest.spyOn(service.paginatedPokemonsCache, 'get');
    const fetchSpy = jest.spyOn(global, 'fetch');

    await service.findAll({ limit: 10, page: 1 });
    await service.findAll({ limit: 10, page: 1 });

    expect(cacheSpy).toHaveBeenCalledTimes(1);
    expect(cacheSpy).toHaveBeenCalledWith('10-1');

    // Otra forma de asegurarnos que no se hizo fetch
    expect(fetchSpy).toHaveBeenCalledTimes(11); // 10 pokemons + 1 initial
  });

  it('should update a pokemon', async () => {
    const id = 4;
    const dto: UpdatePokemonDto = { name: 'Charmander-updated' };

    const updatedPokemon = await service.update(id, dto);

    expect(updatedPokemon).toEqual({
      id: 4,
      name: dto.name,
      type: 'fire',
      hp: 39,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/4.png',
      ],
    });
  });

  it('should not update pokemon if not exists', async () => {
    const id = 4_000_000;
    const dto: UpdatePokemonDto = { name: 'Charmander-updated' };

    try {
      await service.update(id, dto);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(NotFoundException);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(error.message).toBe(`Pokemon with id ${id} not found`);
    }
  });

  it('should remove a pokemon', async () => {
    const id = 1;
    await service.findOne(id); // to cache it

    await service.remove(id);
    expect(service.pokemonsCache.get(id)).toBeUndefined();
  });
});
