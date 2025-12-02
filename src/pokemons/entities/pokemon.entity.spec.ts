import { Pokemon } from './pokemon.entity';

describe('PokemonEntity', () => {
  it('should create a Pokemon Instance', () => {
    const pokemon = new Pokemon();
    expect(pokemon).toBeInstanceOf(Pokemon);
  });

  it('should hace these properties', () => {
    const pokemon = new Pokemon();
    pokemon.id = 1;
    pokemon.name = 'bulbasaur';
    pokemon.type = 'grass';
    pokemon.hp = 45;
    pokemon.sprites = [
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
    ];

    expect(pokemon).toHaveProperty('id', 1);
    expect(pokemon).toHaveProperty('name', 'bulbasaur');
    expect(pokemon).toHaveProperty('type', 'grass');
    expect(pokemon).toHaveProperty('hp', 45);
    expect(pokemon).toHaveProperty('sprites');
    expect(pokemon.sprites.length).toBe(2);
  });
});
