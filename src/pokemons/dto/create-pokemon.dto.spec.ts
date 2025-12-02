import { validate } from 'class-validator';
import { CreatePokemonDto } from './create-pokemon.dto';

describe('CreatePokemonDto', () => {
  it('should be with correct values', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Pikachu';
    dto.type = 'Electric';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be invalid if name is not present', async () => {
    const dto = new CreatePokemonDto();
    dto.type = 'Electric';

    const errors = await validate(dto);
    const nameErrors = errors.find((e) => e.property === 'name');

    expect(nameErrors).toBeDefined();
  });

  it('should be invalid if type is not present', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Pikachu';

    const errors = await validate(dto);
    const typeError = errors.find((e) => e.property === 'type');

    expect(typeError).toBeDefined();
  });

  // Otra forma de evaluar que las propiedadaes no estan presentes pero en un solo test
  it('should be invalid if properties required are not present', async () => {
    const dto = new CreatePokemonDto();

    const errors = await validate(dto);
    const nameErrors = errors.find((e) => e.property === 'name');
    const typeError = errors.find((e) => e.property === 'type');

    expect(nameErrors).toBeDefined();
    expect(typeError).toBeDefined();
  });

  it('should hp must be a positive number', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Pikachu';
    dto.type = 'Electric';
    dto.hp = -10;

    const errors = await validate(dto);
    const hpErrors = errors.find((e) => e.property === 'hp');
    const constraints = hpErrors?.constraints;

    expect(hpErrors).toBeDefined();
    expect(constraints).toBeDefined();
    expect(constraints).toEqual({ min: 'hp must not be less than 0' });
    //expect(constraints?.min).toBeDefined();
  });

  it('should be invalid if non-string sprites present', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Pikachu';
    dto.type = 'Electric';
    dto.sprites = [123, 456] as unknown as string[];

    const errors = await validate(dto);
    const spritesErrors = errors.find((e) => e.property === 'sprites');

    expect(spritesErrors).toBeDefined();
  });

  it('should be valid with string sprites', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'Pikachu';
    dto.type = 'Electric';
    dto.sprites = ['sprite1.png', 'sprite2.png'];

    const errors = await validate(dto);
    const spritesErrors = errors.find((e) => e.property === 'sprites');

    expect(spritesErrors).toBeUndefined();
  });
});
