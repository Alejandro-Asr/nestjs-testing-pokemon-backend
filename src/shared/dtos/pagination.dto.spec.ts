import 'reflect-metadata';
import { validate } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { plainToInstance } from 'class-transformer';

describe('PaginationDto', () => {
  it('should be with default values', async () => {
    const dto = new PaginationDto();
    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should validate with valid values', async () => {
    const dto = new PaginationDto();
    dto.page = 2;
    dto.limit = 10;
    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('shpould not validate with invalid values', async () => {
    const dto = new PaginationDto();
    dto.page = -1;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThanOrEqual(1);

    for (const error of errors) {
      if (error.property === 'page') {
        expect(error.constraints).toBeDefined();
      } else {
        expect(true).toBeFalsy();
      }
    }
  });

  it('shpould not validate with invalid limit', async () => {
    const dto = new PaginationDto();
    dto.limit = -1;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThanOrEqual(1);

    for (const error of errors) {
      if (error.property === 'limit') {
        expect(error.constraints).toBeDefined();
      } else {
        expect(true).toBeFalsy();
      }
    }
  });

  it('should transform string to number', async () => {
    const input = { limit: '20', page: '3' };
    const dto = plainToInstance(PaginationDto, input);

    const errors = await validate(dto);

    expect(errors.length).toBe(0);

    expect(dto.limit).toBe(20);
    expect(dto.page).toBe(3);
  });
});
